import "server-only";

// Sends texts through Quo. Env: QUO_API_KEY, QUO_PHONE_NUMBER_ID (starts with PN).
// Docs: https://www.quo.com/docs/2026-03-30/messages/send-a-message

/** Sends one text to a 10-digit US number. Throws if Quo doesn't accept it. */
export async function sendText(phone: string, content: string): Promise<void> {
  const key = process.env.QUO_API_KEY;
  const from = process.env.QUO_PHONE_NUMBER_ID;
  if (!key || !from) throw new Error("Quo is not configured");

  const res = await fetch("https://api.quo.com/messages", {
    method: "POST",
    // Quo takes the key as is, without "Bearer".
    headers: { Authorization: key, "Quo-Api-Version": "2026-03-30", "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [`+1${phone}`], content }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Quo returned ${res.status}`);
}
