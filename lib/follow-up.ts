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
// The form's offer is the only one these leads saw, so Day 5 repeats it with its conditions.
const TEXTS: ReadonlyArray<(name: string) => string> = [
  (name) =>
    `Hi ${name}, it's Sun Valley Cleaners. Thanks for your cleaning request! Is now a good time for a quick call, or is later today better? Reply STOP to opt out.`,
  (name) => `Hi ${name}, it's Sun Valley Cleaners. Would a morning or an afternoon work better for your first clean?`,
  (name) =>
    `Hi ${name}, is anything holding you up on the cleaning? If it's price, timing, or what's included, tell me which and I'll see what I can do.`,
  (name) => `Hi ${name}, what's the one cleaning job you'd most like off your list? We can start there.`,
  (name) =>
    `Hi ${name}, your 50% off is still open. It covers your first clean when you book recurring service with a 6-month agreement. Want the details?`,
  (name) => `Hi ${name}, would every other week or once a month suit you better? I can price both.`,
  (name) =>
    `Hi ${name}, this is my last daily text. If you'd still like help with the cleaning, reply here any time. Reply STOP to opt out.`,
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
