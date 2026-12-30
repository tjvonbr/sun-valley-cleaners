import "server-only";
import { normalizePhone } from "@/lib/first-clean";
import { CALL_COUNTS_FOR, followUpText, nextStep } from "@/lib/follow-up";
import type { Lead } from "@/lib/lead-status";
import { getLead, listLeads, updateLead } from "@/lib/leads";
import { lastIncomingCall, sendText } from "@/lib/quo";
import { escapeSlack, postSlackMessage } from "@/lib/slack";

// Env: FOLLOW_UP_MODE is "live", "test" or anything else for off. In test mode only the
// numbers in FOLLOW_UP_TEST_PHONES (comma-separated) are ever enrolled or texted.

const TAG = "[follow-up]";

// Trevor decided that people who call us themselves get the texts without a consent record.
// Other sources (Google LSA, Thumbtack and so on) still need one, even if they called.
const CALLER_SOURCE = "Organic Inbound";
const DAY = 24 * 60 * 60 * 1000;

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

/** Starts the daily texts for a new lead, with the time of their call if that's why we may text them. Never throws. */
export async function enrollLead(id: string, phone: string, calledAt?: string): Promise<void> {
  if (!mayText(phone)) return;
  try {
    // Someone who sends the form twice must not get two sets of texts, and someone who opted
    // out or already booked must not get any.
    const number = normalizePhone(phone);
    const blocked = (await listLeads()).some(
      (l) =>
        l.id !== id &&
        normalizePhone(l.phone) === number &&
        (l.followUp.state === "Active" || l.optedOut || l.status === "Won"),
    );
    if (blocked) return;
    await updateLead(id, {
      "Follow-up": "Active",
      "Follow-up texts sent": 0,
      ...(calledAt && { "Called us on": calledAt }),
    });
  } catch (error) {
    console.error(`${TAG} Could not enroll ${id}:`, error);
  }
}

/** Starts the daily texts for callers added to Airtable in the last day. */
async function enrollCallers(now: Date, deadline: number): Promise<void> {
  const since = new Date(now.getTime() - DAY);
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
      if (calledAt) await enrollLead(lead.id, lead.phone, calledAt);
    } catch (error) {
      console.error(`${TAG} Could not check calls for ${lead.id}:`, error);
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

async function processLead(id: string, now: Date): Promise<"sent" | "ended" | "failed" | null> {
  // Read again right before acting, in case they replied or were stopped a moment ago.
  const lead = await getLead(id);
  if (lead.followUp.state !== "Active" || !mayText(lead.phone)) return null;

  const step = nextStep(lead, now);
  if (step.type === "wait") return null;
  if (step.type === "finish") {
    await updateLead(id, { "Follow-up": "Finished", "Follow-up note": "All texts sent, no reply" });
    return "ended";
  }
  if (step.type === "stop") {
    await updateLead(id, { "Follow-up": "Stopped", "Follow-up note": step.note });
    return "ended";
  }

  // Recorded before sending: if something breaks in between, a text is skipped, never repeated.
  await updateLead(id, {
    "Follow-up texts sent": step.index + 1,
    "Last follow-up text": now.toISOString(),
    "Follow-up note": "",
  });
  try {
    await sendText(normalizePhone(lead.phone), followUpText(lead, step.index));
    return "sent";
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown error";
    console.error(`${TAG} Text ${step.index + 1} to ${id} failed:`, reason);
    await updateLead(id, { "Follow-up": "Stopped", "Follow-up note": `Text ${step.index + 1} failed: ${reason}` });
    await alertCloser(`⚠️ Follow-up text ${step.index + 1} to ${lead.name} didn't send (${reason}). Their texts are stopped.`);
    return "failed";
  }
}

/** Sends every text that is due. Called by the scheduled job. */
export async function runFollowUps(now = new Date()) {
  const counts = { sent: 0, ended: 0, failed: 0 };
  if (!["live", "test"].includes(process.env.FOLLOW_UP_MODE ?? "")) return counts;

  const deadline = Date.now() + 45_000; // stop before the function's 60-second limit
  for (const { id } of await listLeads({ activeOnly: true })) {
    if (Date.now() > deadline) {
      console.warn(`${TAG} Out of time; the rest go in the next run`);
      break;
    }
    try {
      const result = await processLead(id, now);
      if (result) counts[result] += 1;
    } catch (error) {
      counts.failed += 1;
      console.error(`${TAG} Could not process ${id}:`, error);
    }
  }
  try {
    await enrollCallers(now, deadline);
  } catch (error) {
    console.error(`${TAG} Could not look for new callers:`, error);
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
