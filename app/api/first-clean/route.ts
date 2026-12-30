import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import {
  CONSENT_TEXT,
  FREQUENCIES,
  ONE_TIME,
  OTHER_CITY,
  PHONE_DISPLAY,
  TRACKING_KEYS,
  formatPhone,
  normalizePhone,
  validateLead,
} from "@/lib/first-clean";
import { enrollFormLead } from "@/lib/follow-up-run";
import { sendLeadToMeta } from "@/lib/meta-capi";
import { createRateLimiter } from "@/lib/rate-limit";
import { escapeSlack, postSlackMessage } from "@/lib/slack";

// Receives /first-clean leads, saves them to the Airtable Leads table and alerts Slack.
// A lead counts as received if either one works; if both fail the visitor is told to call.
// Env: AIRTABLE_TOKEN, AIRTABLE_LEADS_BASE_ID, AIRTABLE_LEADS_TABLE_ID,
// SLACK_APP_TRACKER_BOT_TOKEN, SLACK_LEADS_CHANNEL_ID, NEXT_PUBLIC_META_PIXEL_ID,
// META_CAPI_ACCESS_TOKEN, META_TEST_EVENT_CODE (testing only).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const TAG = "[first-clean]";

const FIELDS = [
  "frequency",
  "city",
  "otherCity",
  "start",
  "firstName",
  "lastName",
  "phone",
] as const;

// Each IP gets 5 submissions per 10 minutes.
const rateLimit = createRateLimiter(5, 10 * 60 * 1000);

const CALL_US = `Please call us at ${PHONE_DISPLAY}.`;

function text(value: unknown, max = 200): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function fail(error: string, status: number, extra: object = {}) {
  return NextResponse.json({ error, ...extra }, { status });
}

// Returns the new record's id, or null if it wasn't saved.
async function saveToAirtable(fields: Record<string, string>): Promise<string | null> {
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_LEADS_BASE_ID;
  const tableId = process.env.AIRTABLE_LEADS_TABLE_ID;
  if (!token || !baseId || !tableId) {
    console.error(`${TAG} Airtable is not configured`);
    return null;
  }
  try {
    const res = await fetch(`https://api.airtable.com/v0/${baseId}/${tableId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      // typecast lets a city that isn't a dropdown option yet be added.
      body: JSON.stringify({ fields, typecast: true }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`${TAG} Airtable create failed:`, res.status, await res.text().catch(() => ""));
      return null;
    }
    return ((await res.json()) as { id: string }).id;
  } catch (error) {
    console.error(`${TAG} Airtable create threw:`, error);
    return null;
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || undefined;
  const retryAfter = rateLimit(ip ?? "unknown");
  if (retryAfter) {
    return NextResponse.json(
      { error: `Too many requests. ${CALL_US}` },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return fail(`We couldn't read your request. ${CALL_US}`, 400);
  }

  // Honeypot. An error rather than a fake success, so a real person whose browser filled
  // the hidden field isn't dropped without knowing.
  if (text(body.fax_number)) {
    console.warn(`${TAG} Rejected: honeypot filled`);
    return fail(`We couldn't send your request. ${CALL_US}`, 400);
  }

  const lead = Object.fromEntries(FIELDS.map((key) => [key, text(body[key])])) as Record<
    (typeof FIELDS)[number],
    string
  >;
  const errors = validateLead(lead);
  if (Object.keys(errors).length) {
    return fail("Please fix the highlighted fields.", 400, { errors });
  }
  if (lead.frequency === ONE_TIME) {
    return fail("This offer is for recurring cleaning only.", 400);
  }

  const tracking = Object.fromEntries(
    TRACKING_KEYS.map((key) => [key, text(body[key], 1000)]),
  ) as Record<(typeof TRACKING_KEYS)[number], string>;

  const { firstName, lastName } = lead;
  const notes = text(body.notes, 1000);
  const phone = normalizePhone(lead.phone);
  const city = lead.city === OTHER_CITY ? lead.otherCity : lead.city;
  const frequency = FREQUENCIES.find((f) => f.value === lead.frequency)!.label;
  const fromMeta = tracking.fbclid || /^(meta|facebook|fb|instagram|ig)$/i.test(tracking.utm_source);
  const receivedAt = new Date().toISOString();

  const saved = await saveToAirtable({
    "First name": firstName,
    "Last name": lastName,
    // A typed-in city goes in Notes so it doesn't add junk to the City dropdown.
    ...(lead.city === OTHER_CITY ? {} : { City: city }),
    Source: fromMeta ? "Meta" : "Online Lead Form",
    Cadence: lead.frequency,
    Status: "New lead",
    Phone: formatPhone(phone),
    "Lead generated on": receivedAt,
    "Start timing": lead.start,
    Notes: `Offer: 50% off first clean, 6-month agreement (/first-clean)${
      lead.city === OTHER_CITY ? `\nCity: ${city}` : ""
    }${notes ? `\nFrom the customer: ${notes}` : ""}`,
    "UTM source": tracking.utm_source,
    "UTM campaign": tracking.utm_campaign,
    "UTM content": tracking.utm_content,
    fbclid: tracking.fbclid,
    "Consent record": `${receivedAt}\n${CONSENT_TEXT}`,
  });

  const summary = [
    `Name: ${firstName} ${lastName}`,
    `Phone: ${formatPhone(phone)}`,
    `City: ${city}`,
    `How often: ${frequency}`,
    `Start: ${lead.start}`,
    `Notes: ${notes || "—"}`,
    ...TRACKING_KEYS.map((key) => `${key}: ${tracking[key] || "—"}`),
  ].join("\n");

  const alerted = process.env.SLACK_LEADS_CHANNEL_ID
    ? await postSlackMessage(
        escapeSlack(
          `${saved ? "New first-clean lead" : "⚠️ NEW LEAD NOT SAVED TO AIRTABLE — add it by hand"}\n${summary}`,
        ),
        undefined,
        process.env.SLACK_LEADS_CHANNEL_ID,
      )
    : false;

  if (!saved && !alerted) {
    // Last resort: the server log is now the only copy of this lead.
    console.error(`${TAG} LEAD NOT DELIVERED\n${summary}`);
    return fail(`Sorry, your request didn't go through. ${CALL_US}`, 502);
  }

  const eventId = randomUUID();
  const cookie = (name: string) =>
    request.headers.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))?.[1];

  const toMeta = sendLeadToMeta({
    eventId,
    sourceUrl: text(request.headers.get("referer"), 2000) || new URL("/first-clean", request.url).href,
    phone,
    firstName,
    lastName,
    city,
    ip,
    userAgent: request.headers.get("user-agent") ?? "",
    fbc: cookie("_fbc") ?? (tracking.fbclid ? `fb.1.${Date.now()}.${tracking.fbclid}` : undefined),
    fbp: cookie("_fbp"),
  });
  await Promise.all([toMeta, saved && enrollFormLead(saved, phone)]);

  return NextResponse.json({ ok: true, eventId });
}
