import "server-only";

// Sends texts and looks up calls through Quo. Env: QUO_API_KEY, QUO_PHONE_NUMBER_ID (starts with PN).
// Docs: https://www.quo.com/docs/2026-03-30/messages/send-a-message
//       https://www.quo.com/docs/2026-03-30/calls/list-calls

const API = "https://api.quo.com";
const VERSION = { "Quo-Api-Version": "2026-03-30" };

/** Sends one text to a 10-digit US number. Throws if Quo doesn't accept it. */
export async function sendText(phone: string, content: string): Promise<void> {
  const key = process.env.QUO_API_KEY;
  const from = process.env.QUO_PHONE_NUMBER_ID;
  if (!key || !from) throw new Error("Quo is not configured");

  const res = await fetch(`${API}/messages`, {
    method: "POST",
    // Quo takes the key as is, without "Bearer".
    headers: { Authorization: key, ...VERSION, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [`+1${phone}`], content }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Quo returned ${res.status}`);
}

/** When this 10-digit US number last called us since `since`, or null if it didn't. Throws if Quo can't say. */
export async function lastIncomingCall(phone: string, since: Date): Promise<string | null> {
  const key = process.env.QUO_API_KEY;
  if (!key) throw new Error("Quo is not configured");

  const query = new URLSearchParams({
    participant: `+1${phone}`,
    direction: "incoming",
    "createdAt[gte]": since.toISOString(),
    limit: "1", // newest first
  });
  const res = await fetch(`${API}/calls?${query}`, {
    headers: { Authorization: key, ...VERSION },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Quo returned ${res.status}`);
  const { data } = (await res.json()) as { data: Array<{ createdAt: string }> };
  return data[0]?.createdAt ?? null;
}
