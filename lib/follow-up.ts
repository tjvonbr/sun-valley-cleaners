import { normalizePhone } from "@/lib/first-clean";
import type { Lead } from "@/lib/lead-status";

// The 7-day text sequence for people who sent the /first-clean form: what each text says and
// when it goes out. Sending lives in lib/follow-up-run.ts.

export const TEXT_COUNT = 7;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const CALL_FIRST = 5 * MINUTE; // time for the closer to call before the first text
const FIRST_TEXT_EXPIRES = 24 * HOUR;
const BETWEEN_TEXTS = 24 * HOUR - 5 * MINUTE; // a little under a day so sends don't drift later
const GIVE_UP = 72 * HOUR; // sending was off this long, so picking up mid-sequence would be odd
const OPENS = 9; // 9 AM to 7 PM Arizona time
const CLOSES = 19;

// Plain keyboard characters only: a curly quote or accent more than doubles what Quo charges.
// These send automatically, so they can't claim open slots or limited spots nobody has checked.
const TEXTS: ReadonlyArray<(name: string) => string> = [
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

/** The text at `index` (0 to 6), addressed to the lead. */
export function followUpText(index: number, firstName: string): string {
  // People type anything into a name box, so only a plain first word is used.
  const plain = firstName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u2019/g, "'");
  const word = plain.trim().split(/\s+/)[0];
  return TEXTS[index](/^[A-Za-z][A-Za-z'-]{0,19}$/.test(word) ? word : "there");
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
  if (!lead.hasConsent) return { type: "stop", note: "No record of consent to text" };

  const sent = lead.followUp.textsSent;
  const since = now.getTime() - Date.parse((sent ? lead.followUp.lastTextAt : lead.receivedAt) ?? "");
  if (Number.isNaN(since)) return { type: "stop", note: "Missing date" };

  if (sent >= TEXT_COUNT) return since > GIVE_UP ? { type: "finish" } : { type: "wait" };
  if (since > (sent ? GIVE_UP : FIRST_TEXT_EXPIRES)) return { type: "stop", note: "Texts were paused too long" };
  if (since < (sent ? BETWEEN_TEXTS : CALL_FIRST)) return { type: "wait" };

  const hour = Number(PHOENIX_HOUR.format(now));
  return hour >= OPENS && hour < CLOSES ? { type: "send", index: sent } : { type: "wait" };
}
