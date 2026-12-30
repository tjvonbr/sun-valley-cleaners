import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { handleConversation, handleOptOut, handleReply } from "@/lib/follow-up-run";

// Receives Quo (formerly OpenPhone) webhooks: messages, calls, contacts and tasks.
// Deliveries are signed Standard Webhooks style: HMAC-SHA256 over
// `{webhook-id}.{webhook-timestamp}.{raw body}`, keyed by the base64-decoded `whsec_...`
// signing secret. Any non-2xx response makes Quo retry (up to 8 attempts over ~27h), so
// unsupported events are acked with 200.
// Docs: https://www.quo.com/docs/2026-03-30/webhooks-overview
//       https://www.quo.com/docs/2026-03-30/webhooks-signature-validation

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TAG = "[quo-webhook]";
const MAX_AGE_SECONDS = 5 * 60;

// Common envelope; `data` varies by `type`.
interface QuoEvent {
  id: string;
  apiVersion: string;
  createdAt: string;
  type: string;
  data: {
    resource?: {
      id?: string;
      callId?: string;
      text?: string;
      status?: string;
      duration?: number;
      createdAt?: string;
      phoneNumber?: string;
      [key: string]: unknown;
    };
    context?: {
      orgId?: string;
      phoneNumberId?: string;
      conversationId?: string;
      senderIdentifier?: string;
      participants?: { external?: string[] };
      [key: string]: unknown;
    };
    links?: { quo?: string };
  };
}

function isValidSignature(rawBody: string, headers: Headers, secret: string): boolean {
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signatures = headers.get("webhook-signature");
  if (!id || !timestamp || !signatures) return false;

  // Reject stale (or future-dated) deliveries to prevent replays.
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > MAX_AGE_SECONDS) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${rawBody}`).digest();

  // The header may hold several space-separated `v1,<base64>` entries (key rotation).
  return signatures.split(" ").some((entry) => {
    const [version, signature] = entry.split(",");
    if (version !== "v1" || !signature) return false;
    const received = Buffer.from(signature, "base64");
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}

// Calls shorter than this are treated as voicemail or a hang-up, not a conversation.
const CONVERSATION_SECONDS = 60;

// Ends a lead's automatic texts when they reply, opt out or talk with us. Throwing makes the route return a 500 so Quo retries.
// Only IDs and types are logged: payloads contain phone numbers and message text.
async function handleEvent(event: QuoEvent): Promise<void> {
  const resourceId = event.data?.resource?.id ?? event.data?.resource?.callId ?? "unknown";
  console.log(`${TAG} ${event.type} resource=${resourceId} event=${event.id}`);

  // Until follow-up texts are set up there's nothing to stop. "off" only pauses sending, so
  // replies and opt-outs are still recorded then.
  if (!process.env.FOLLOW_UP_MODE) return;

  const { resource, context } = event.data ?? {};
  switch (event.type) {
    case "message.received":
      if (context?.senderIdentifier) await handleReply(context.senderIdentifier, resource?.text ?? "");
      break;
    case "message.optedout":
      if (resource?.phoneNumber) await handleOptOut(resource.phoneNumber);
      break;
    case "call.completed":
      if (resource?.status === "answered" && (resource.duration ?? 0) >= CONVERSATION_SECONDS) {
        const startedAt = Date.parse(resource.createdAt ?? "") || Date.now() - (resource.duration ?? 0) * 1000;
        for (const phone of context?.participants?.external ?? []) await handleConversation(phone, startedAt);
      }
      break;
    default:
      // TODO: missed calls and voicemails (e.g. notify Slack).
      break;
  }
}

export async function POST(request: Request) {
  const secret = process.env.QUO_WEBHOOK_SECRET;
  if (!secret) {
    console.error(`${TAG} QUO_WEBHOOK_SECRET is not set`);
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // Signature is computed over the exact bytes sent, so read the raw text before parsing.
  const rawBody = await request.text();
  if (!isValidSignature(rawBody, request.headers, secret)) {
    console.warn(`${TAG} Rejected request: invalid signature`);
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let event: QuoEvent;
  try {
    event = JSON.parse(rawBody);
  } catch {
    console.warn(`${TAG} Rejected request: invalid JSON body`);
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (typeof event?.type !== "string") {
    console.warn(`${TAG} Ignored payload without a type`);
    return NextResponse.json({ ok: true, skipped: "Missing event type" });
  }

  try {
    await handleEvent(event);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`${TAG} Failed to handle ${event.type} ${event.id}`, error);
    return NextResponse.json({ error: "Could not process event" }, { status: 500 });
  }
}
