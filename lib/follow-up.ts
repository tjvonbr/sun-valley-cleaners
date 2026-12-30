import { normalizePhone } from "@/lib/first-clean";
import type { Lead } from "@/lib/lead-status";

// The two text sequences: 7 daily texts for people who sent the /first-clean form or called us,
// and a slower set for people who got a quote and went quiet. This file holds what each text says
// and when it goes out. Sending lives in lib/follow-up-run.ts.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const CALL_FIRST = 5 * MINUTE; // time for the closer to call before the first text
const AFTER_THEIR_CALL = HOUR; // time for the closer to finish the call and mark them quoted
const EARLY = 5 * MINUTE; // a little under full days so sends don't drift later
const FIRST_TEXT_EXPIRES = DAY; // "we got your request" makes no sense later than this
const TOO_LATE = 2 * DAY; // sending was off this long past the due time, so stop instead
const FINISH_AFTER = 3 * DAY; // time to reply to the last text
const OPENS = 9; // 9 AM to 7 PM Arizona time
const CLOSES = 19;

/** A call to us counts for just under 3 months, the federal do-not-call window for an inquiry. */
export const CALL_COUNTS_FOR = 89 * DAY;

type Text = (name: string) => string;

// Plain keyboard characters only: a curly quote or accent more than doubles what Quo charges.
// These send automatically, so they can't claim open slots or limited spots nobody has checked.
const NEW_LEAD_TEXTS: readonly Text[] = [
  // 1. Confirm receipt
  (name) =>
    `Hi ${name}, it's Sun Valley Cleaners. We got your cleaning request, thank you! When's a good time for a quick call? Reply STOP to opt out.`,
  // 2. Invite to book
  (name) =>
    `Hi ${name}, it's Sun Valley Cleaners. Ready to book your first clean? Tell me a day you'd like, morning or afternoon, and I'll check the schedule.`,
  // 3. Gentle urgency
  (name) =>
    `Hi ${name}, the sooner we pick a day, the better your chance of getting the time you want. What day should I check for you?`,
  // 4. Remove friction
  (name) =>
    `Hi ${name}, no call needed if you'd rather text. Send me your number of bedrooms and bathrooms and I'll work up a price.`,
  // 5. Quick yes/no
  (name) => `Hi ${name}, quick question: do you still want help with the cleaning? A yes or no is fine.`,
  // 6. Openings next week
  (name) => `Hi ${name}, want me to check our openings for next week? Tell me which day is best and I'll see what we have.`,
  // 7. Graceful close
  (name) =>
    `Hi ${name}, I don't want to crowd your phone, so this is my last daily text. If you'd like a clean later, just reply here. Reply STOP to opt out.`,
];

// Replaces the first daily text for callers, who may or may not have talked with us.
const CALLER_FIRST_TEXT: Text = (name) =>
  `Hi ${name}, it's Sun Valley Cleaners. Thanks for calling us! What questions can I answer about your cleaning? Reply STOP to opt out.`;

// `day` counts from when the closer marks the lead quoted. To drop a text, delete its entry.
const QUOTE_TEXTS: ReadonlyArray<{ day: number; text: Text }> = [
  // Questions
  {
    day: 1,
    text: (name) =>
      `Hi ${name}, it's Sun Valley Cleaners. Any questions about your quote? I'm happy to go over what's included. Reply STOP to opt out.`,
  },
  // Price
  {
    day: 3,
    text: (name) =>
      `Hi ${name}, was the price more than you had in mind? If so, tell me what would work and I'll see what we can adjust.`,
  },
  // Smaller clean
  {
    day: 5,
    text: (name) =>
      `Hi ${name}, we could also start smaller, like just the kitchen and bathrooms. Want a price for that?`,
  },
  // Schedule. No discount: they already heard the 50% offer before the quote.
  {
    day: 8,
    text: (name) =>
      `Hi ${name}, would coming less often fit your budget better? I can price every other week or once a month for you.`,
  },
  // Close
  {
    day: 14,
    text: (name) =>
      `Hi ${name}, should I close out your quote or keep it open? Either is fine. Reply STOP to opt out.`,
  },
];

/** How many texts are in the lead's sequence. */
export function textCount(lead: Pick<Lead, "quotedAt">): number {
  return lead.quotedAt ? QUOTE_TEXTS.length : NEW_LEAD_TEXTS.length;
}

/** The text at `index` (from 0) in the lead's sequence, addressed to them. */
export function followUpText(lead: Pick<Lead, "quotedAt" | "calledAt" | "firstName">, index: number): string {
  // People type anything into a name box, so only a plain first word is used.
  const plain = lead.firstName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u2019/g, "'");
  const word = plain.trim().split(/\s+/)[0];
  const daily = index === 0 && lead.calledAt ? CALLER_FIRST_TEXT : NEW_LEAD_TEXTS[index];
  const text = lead.quotedAt ? QUOTE_TEXTS[index].text : daily;
  return text(/^[A-Za-z][A-Za-z'-]{0,19}$/.test(word) ? word : "there");
}

/** How long to wait before the text at `index`, and when it's too late to send it. */
function timing(lead: Lead, index: number): { due: number; expires: number } {
  if (!lead.quotedAt && index === 0) {
    return { due: lead.calledAt ? AFTER_THEIR_CALL : CALL_FIRST, expires: FIRST_TEXT_EXPIRES };
  }
  const days = lead.quotedAt ? QUOTE_TEXTS[index].day - (index ? QUOTE_TEXTS[index - 1].day : 0) : 1;
  return { due: days * DAY - EARLY, expires: days * DAY + TOO_LATE };
}

export type FollowUpStep =
  | { type: "wait" }
  | { type: "send"; index: number }
  | { type: "stop"; note: string }
  | { type: "finish" };

const PHOENIX_HOUR = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Phoenix",
  hour: "numeric",
  hourCycle: "h23",
});

/** Decides what to do with an Active lead right now. */
export function nextStep(lead: Lead, now: Date): FollowUpStep {
  if (lead.optedOut) return { type: "stop", note: "Opted out" };
  if (lead.status === "Won" || lead.status === "Lost") return { type: "stop", note: `Marked ${lead.status}` };
  if (!normalizePhone(lead.phone)) return { type: "stop", note: "No valid phone number" };
  if (!lead.hasConsent) {
    if (!lead.calledAt) return { type: "stop", note: "No record of consent to text" };
    // Written so that an unreadable date stops the texts too.
    if (!(now.getTime() - Date.parse(lead.calledAt) < CALL_COUNTS_FOR)) {
      return { type: "stop", note: "Over 3 months since they called" };
    }
  }

  const sent = lead.followUp.textsSent;
  const from = sent ? lead.followUp.lastTextAt : (lead.quotedAt ?? lead.calledAt ?? lead.receivedAt);
  const since = now.getTime() - Date.parse(from ?? "");
  if (Number.isNaN(since)) return { type: "stop", note: "Missing date" };
  if (sent >= textCount(lead)) return since > FINISH_AFTER ? { type: "finish" } : { type: "wait" };

  const { due, expires } = timing(lead, sent);
  if (since > expires) return { type: "stop", note: "Texts were paused too long" };
  if (since < due) return { type: "wait" };

  const hour = Number(PHOENIX_HOUR.format(now));
  return hour >= OPENS && hour < CLOSES ? { type: "send", index: sent } : { type: "wait" };
}
