import "server-only";
import { normalizePhone } from "@/lib/first-clean";
import { CALL_COUNTS_FOR, followUpText, isTextingTime, nextStep } from "@/lib/follow-up";
import type { Lead } from "@/lib/lead-status";
import { getLead, listLeads, updateLead, updateLeads, type LeadUpdate } from "@/lib/leads";
import { lastIncomingCall, sendText } from "@/lib/quo";
import { escapeSlack, postSlackMessage } from "@/lib/slack";

// Env: FOLLOW_UP_MODE is "live", "test" or anything else for off. In test mode only the
// numbers in FOLLOW_UP_TEST_PHONES (comma-separated) are ever enrolled or texted.

const TAG = "[follow-up]";

// Trevor decided that people who call us themselves get the texts without a consent record.
// Other sources (Google LSA, Thumbtack and so on) still need one, even if they called.
const CALLER_SOURCE = "Organic Inbound";
const HOUR = 60 * 60 * 1000;
// Callers added this recently start the daily texts: two days in case the job misses a run, plus an
// hour because it can run up to an hour late.
const NEW_CALLER = 49 * HOUR;

const BATCH = 10; // the most Airtable updates in one request
const CLAIM_WAIT = 2000;

/** Whether automatic texts may go to this number in the current mode. */
export function mayText(phone: string): boolean {
  const number = normalizePhone(phone);
  if (!number) return false;
  if (process.env.FOLLOW_UP_MODE === "live") return true;
  return (
    process.env.FOLLOW_UP_MODE === "test" &&
    (process.env.FOLLOW_UP_TEST_PHONES ?? "").split(",").some((p) => normalizePhone(p) === number)
  );
}

async function alertCloser(text: string): Promise<void> {
  // Without this check the message would go to the hiring channel.
  const channel = process.env.SLACK_LEADS_CHANNEL_ID;
  if (channel) await postSlackMessage(escapeSlack(text), undefined, channel);
}

/** Whether someone with this number is already getting texts, opted out or booked. */
async function isBlocked(id: string, phone: string): Promise<boolean> {
  const number = normalizePhone(phone);
  return (await listLeads()).some(
    (l) =>
      l.id !== id &&
      normalizePhone(l.phone) === number &&
      (l.followUp.state === "Active" || l.optedOut || l.status === "Won"),
  );
}

/**
 * Starts the daily texts for a lead who just sent the form. The first one goes out right away, or
 * with the next daily job if it's too early or late to text. Never throws.
 */
export async function enrollFormLead(id: string, phone: string, now = new Date()): Promise<void> {
  if (!mayText(phone)) return;
  try {
    if (await isBlocked(id, phone)) return;
    const sendNow = isTextingTime(now);
    // Saved as sent in the same step as Active, so the daily job can't also send it.
    await updateLead(id, {
      "Follow-up": "Active",
      "Follow-up texts sent": sendNow ? 1 : 0,
      ...(sendNow && { "Last follow-up text": now.toISOString() }),
    });
    if (sendNow) await sendRecorded(await getLead(id), 0);
  } catch (error) {
    console.error(`${TAG} Could not enroll ${id}:`, error);
  }
}

/** Starts the daily texts for callers recently added to Airtable. */
async function enrollCallers(now: Date, deadline: number): Promise<void> {
  const since = new Date(now.getTime() - NEW_CALLER);
  const callers = (await listLeads()).filter(
    (l) =>
      l.source === CALLER_SOURCE &&
      l.status === "New lead" &&
      !l.followUp.state &&
      !l.optedOut &&
      Date.parse(l.receivedAt ?? "") > since.getTime() &&
      mayText(l.phone),
  );
  for (const lead of callers) {
    if (Date.now() > deadline) return;
    try {
      // The Source is typed in by hand, so the call itself has to be in Quo.
      const calledAt = await lastIncomingCall(normalizePhone(lead.phone), since);
      if (!calledAt || (await isBlocked(lead.id, lead.phone))) continue;
      await updateLead(lead.id, { "Follow-up": "Active", "Follow-up texts sent": 0, "Called us on": calledAt });
    } catch (error) {
      console.error(`${TAG} Could not enroll caller ${lead.id}:`, error);
    }
  }
}

/**
 * Records that a lead got a quote, ends their daily texts and starts the quote texts if they
 * may be texted. Only the dashboard calls this, so no lead gets quote texts by itself.
 */
export async function markLeadQuoted(id: string): Promise<{ error?: string }> {
  const lead = await getLead(id);
  if (lead.status === "Won" || lead.status === "Lost") return { error: `This lead is marked ${lead.status}.` };

  const number = normalizePhone(lead.phone);
  const others = number ? (await listLeads()).filter((l) => l.id !== id && normalizePhone(l.phone) === number) : [];
  let blocked = "";
  let calledAt: string | null = null;
  if (!number) blocked = "no valid phone number";
  else if (lead.optedOut || others.some((l) => l.optedOut)) blocked = "opted out";
  else if (!mayText(lead.phone)) blocked = "automatic texts are off";
  else if (!lead.hasConsent && lead.source !== CALLER_SOURCE) blocked = "no record of consent to text";
  else if (!lead.hasConsent) {
    try {
      calledAt = await lastIncomingCall(number, new Date(Date.now() - CALL_COUNTS_FOR));
      if (!calledAt) blocked = "no consent record, and no call from them in Quo in the last 3 months";
    } catch (error) {
      console.error(`${TAG} Could not check calls for ${id}:`, error);
      blocked = "couldn't check their calls in Quo";
    }
  }

  await updateLead(id, {
    Status: "In progress",
    Reason: "Quote sent",
    "Quoted on": new Date().toISOString(),
    ...(calledAt && { "Called us on": calledAt }),
    "Follow-up": blocked ? "Stopped" : "Active",
    "Follow-up texts sent": 0,
    "Follow-up note": blocked && `Quoted, not texting: ${blocked}`,
  });
  // The same person may have sent the form twice; only one record should be texting them.
  for (const other of others) {
    if (other.followUp.state === "Active") {
      await updateLead(other.id, { "Follow-up": "Stopped", "Follow-up note": "Quoted on another record" });
    }
  }
  return {};
}

/** Sends a text that is already recorded as sent. If it fails, stops the lead's texts and tells the closer. */
async function sendRecorded(lead: Lead, index: number): Promise<"sent" | "failed"> {
  try {
    await sendText(normalizePhone(lead.phone), followUpText(lead, index));
    return "sent";
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown error";
    console.error(`${TAG} Text ${index + 1} to ${lead.id} failed:`, reason);
    await updateLead(lead.id, { "Follow-up": "Stopped", "Follow-up note": `Text ${index + 1} failed: ${reason}` });
    await alertCloser(`⚠️ Follow-up text ${index + 1} to ${lead.name} didn't send (${reason}). Their texts are stopped.`);
    return "failed";
  }
}

const activeLeads = async () => new Map((await listLeads({ activeOnly: true })).map((l) => [l.id, l]));

/** Handles up to 10 leads: ends the texts that should end and sends the ones that are due. */
async function processBatch(ids: string[], now: Date, counts: { sent: number; ended: number; failed: number }) {
  // Recorded before sending: if something breaks in between, a text is skipped, never repeated.
  // The random part makes this run's time different from another run's.
  const at = now.getTime() + Math.floor(Math.random() * 60_000);
  const updates: Array<{ id: string; fields: LeadUpdate }> = [];
  const claimed: Array<{ id: string; index: number }> = [];
  const before = await activeLeads();
  for (const id of ids) {
    const lead = before.get(id);
    const step = lead && nextStep(lead, now);
    if (!step || step.type === "wait") continue;
    if (step.type === "send") {
      claimed.push({ id, index: step.index });
      const fields = { "Follow-up texts sent": step.index + 1, "Last follow-up text": new Date(at).toISOString() };
      updates.push({ id, fields: { ...fields, "Follow-up note": "" } });
    } else {
      const fields =
        step.type === "stop"
          ? { "Follow-up": "Stopped", "Follow-up note": step.note }
          : { "Follow-up": "Finished", "Follow-up note": "All texts sent, no reply" };
      updates.push({ id, fields });
      counts.ended += 1;
    }
  }
  await updateLeads(updates);
  if (!claimed.length) return;

  // Vercel can start the job twice. If both runs recorded the same text, only the one whose time
  // is still saved after this wait sends it.
  await new Promise((resolve) => setTimeout(resolve, CLAIM_WAIT));
  const after = await activeLeads(); // also leaves out anyone who replied a moment ago
  for (const { id, index } of claimed) {
    const lead = after.get(id);
    if (!lead || lead.followUp.textsSent !== index + 1 || Date.parse(lead.followUp.lastTextAt ?? "") !== at) continue;
    counts[await sendRecorded(lead, index)] += 1;
  }
}

/** Sends every text that is due. Called by the daily job. */
export async function runFollowUps(now = new Date()) {
  const counts = { sent: 0, ended: 0, failed: 0 };
  if (!["live", "test"].includes(process.env.FOLLOW_UP_MODE ?? "")) return counts;

  const deadline = Date.now() + 40_000; // stop before the function's 60-second limit
  try {
    await enrollCallers(now, deadline);
  } catch (error) {
    console.error(`${TAG} Could not look for new callers:`, error);
  }

  const due = (await listLeads({ activeOnly: true }))
    .filter((l) => mayText(l.phone) && nextStep(l, now).type !== "wait")
    .map((l) => l.id);
  for (let i = 0; i < due.length; i += BATCH) {
    if (Date.now() > deadline) {
      // Tomorrow's run sends these; a text can go out up to two days late.
      console.warn(`${TAG} Out of time with ${due.length - i} leads left`);
      break;
    }
    const ids = due.slice(i, i + BATCH);
    try {
      await processBatch(ids, now, counts);
    } catch (error) {
      counts.failed += 1;
      console.error(`${TAG} Could not finish the batch ${ids.join(", ")}:`, error);
    }
  }
  return counts;
}

/** Ends the sequence for anyone with this number who matches. Returns the leads that were Active. */
async function stopByPhone(phone: string, note: string, matches = (_: Lead) => true): Promise<Lead[]> {
  const number = normalizePhone(phone);
  if (!number) return [];
  const leads = (await listLeads({ activeOnly: true })).filter(
    (l) => normalizePhone(l.phone) === number && matches(l),
  );
  for (const lead of leads) await updateLead(lead.id, { "Follow-up": "Stopped", "Follow-up note": note });
  return leads;
}

export async function handleReply(phone: string, text: string): Promise<void> {
  const [lead] = await stopByPhone(phone, "They replied");
  if (lead) await alertCloser(`💬 ${lead.name} (${lead.phone}) replied: "${text.slice(0, 500)}"\nTheir automatic texts have stopped.`);
}

export async function handleConversation(phone: string, startedAt: number): Promise<void> {
  // Quo reports a call after it ends, so the call where the quote was given, or the one that let us
  // text a caller, can arrive after the texts start. That call must not end them. The minute allows
  // for small differences between Quo's timestamps.
  await stopByPhone(phone, "Talked on the phone", (l) => {
    const from = l.quotedAt ?? l.calledAt;
    return !from || startedAt > Date.parse(from) + 60_000;
  });
}

export async function handleOptOut(phone: string): Promise<void> {
  const number = normalizePhone(phone);
  if (!number) return;
  await stopByPhone(phone, "Opted out");
  // Every lead with the number, not only the ones being texted.
  for (const lead of await listLeads()) {
    if (normalizePhone(lead.phone) === number && !lead.optedOut) {
      await updateLead(lead.id, { "Opted out of marketing campaigns?": "Yes" });
    }
  }
}
