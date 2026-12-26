import { createHash } from "crypto";

// Sends a server-side "Lead" to Meta's Conversions API. `eventId` must match the Pixel's
// eventID so Meta counts the two once.
// Docs: https://developers.facebook.com/documentation/ads-commerce/conversions-api/using-the-api
// Never throws: a tracking problem must not fail a lead.

const API_VERSION = "v27.0";

interface LeadEvent {
  eventId: string;
  sourceUrl: string;
  phone: string; // 10-digit US number
  firstName: string;
  lastName: string;
  city: string;
  ip?: string;
  userAgent: string;
  fbc?: string;
  fbp?: string;
}

const hash = (value: string) =>
  value ? [createHash("sha256").update(value).digest("hex")] : undefined;

const lettersOnly = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export async function sendLeadToMeta(lead: LeadEvent): Promise<void> {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixelId || !token) {
    console.warn("Meta Conversions API not configured; skipping Lead event");
    return;
  }

  // Set only while testing, to see events under Events Manager > Test Events.
  const testCode = process.env.META_TEST_EVENT_CODE;

  const body = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: lead.eventId,
        action_source: "website",
        event_source_url: lead.sourceUrl,
        user_data: {
          ph: hash(`1${lead.phone}`),
          fn: hash(lettersOnly(lead.firstName)),
          ln: hash(lettersOnly(lead.lastName)),
          ct: hash(lettersOnly(lead.city)),
          country: hash("us"),
          client_ip_address: lead.ip,
          client_user_agent: lead.userAgent,
          fbc: lead.fbc,
          fbp: lead.fbp,
        },
      },
    ],
    ...(testCode ? { test_event_code: testCode } : {}),
    access_token: token,
  };

  try {
    const res = await fetch(`https://graph.facebook.com/${API_VERSION}/${pixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.error("Meta Lead event failed:", res.status, await res.text().catch(() => ""));
    }
  } catch (error) {
    console.error("Meta Lead event threw:", error);
  }
}
