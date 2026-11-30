import { NextResponse } from "next/server";
import { createRateLimiter } from "@/lib/rate-limit";
import { escapeSlack, postSlackMessage } from "@/lib/slack";

// Receives job applications from the /careers form, adds them to the Airtable
// applicants table, then notifies the hiring Slack channel. Expected Airtable fields:
// First Name, Last Name, Role, City, Email, Phone, Experience, Driver's License,
// Reliable Transportation, About (long text).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITS = {
  firstName: 100,
  lastName: 100,
  role: 100,
  city: 100,
  email: 200,
  phone: 30,
  experience: 50,
  driversLicense: 100,
  transportation: 10,
  about: 2000,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Each IP gets 5 submissions per 10 minutes.
const rateLimit = createRateLimiter(5, 10 * 60 * 1000);

function field(body: Record<string, unknown>, key: keyof typeof LIMITS): string {
  const value = body[key];
  return typeof value === "string" ? value.trim().slice(0, LIMITS[key]) : "";
}

export async function POST(request: Request) {
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableId = process.env.AIRTABLE_APPLICANTS_TABLE_ID;
  if (!token || !baseId || !tableId) {
    return NextResponse.json({ error: "Applications are not configured" }, { status: 500 });
  }

  // The hosting proxy sets x-forwarded-for; the first entry is the client.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const retryAfter = rateLimit(ip);
  if (retryAfter) {
    return NextResponse.json(
      { error: "Too many applications. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot: pretend success so bots don't retry.
  if (typeof body.website === "string" && body.website !== "") {
    return NextResponse.json({ ok: true });
  }

  const firstName = field(body, "firstName");
  const lastName = field(body, "lastName");
  const role = field(body, "role");
  const city = field(body, "city");
  const email = field(body, "email");
  const phone = field(body, "phone");
  const experience = field(body, "experience")
  const driversLicense = field(body, "driversLicense")
  const transportation = field(body, "transportation")
  const about = field(body, "about")

  if (!firstName || !lastName || !phone || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "First name, last name, phone, and a valid email are required" },
      { status: 400 },
    );
  }

  const payload = {
    fields: {
      "First Name": firstName,
      "Last Name": lastName,
      Role: role,
      City: city,
      Email: email,
      Phone: phone,
      Experience: experience,
      "Driver's License": driversLicense,
      "Reliable Transportation": transportation,
      About: about,
    },
  };

  const createFailed = () =>
    NextResponse.json({ error: "There was an error creating a prospect record" }, { status: 502 });

  let res: Response;
  try {
    res = await fetch(`https://api.airtable.com/v0/${baseId}/${tableId}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    console.error("Airtable applicant create threw:", error);
    return createFailed();
  }
  if (!res.ok) {
    console.error("Airtable applicant create failed:", res.status, await res.text().catch(() => ""));
    return createFailed();
  }

  // Link straight to the new Airtable record, if the response includes its id.
  const recordId = await res.json().then((r) => r?.id as string | undefined).catch(() => undefined);

  const detail = (label: string, value: string) => ({
    type: "mrkdwn",
    text: `*${label}*\n${escapeSlack(value) || "—"}`,
  });

  // Slack rejects section text over 3000 characters, and escaping can lengthen the answer.
  // The second replace drops an entity cut in half by the slice.
  const aboutText = escapeSlack(about).slice(0, 2900).replace(/&[a-z]*$/, "");

  // Awaited so the serverless function isn't frozen before Slack is notified.
  await postSlackMessage(`New applicant: ${firstName} ${lastName} (${role || "no role"})`, [
    {
      type: "section",
      fields: [
        detail("First name", firstName),
        detail("Last name", lastName),
        detail("Role", role),
        detail("Phone", phone),
        detail("Email", email),
        detail("City", city),
        detail("Experience", experience),
        detail("Driver's license", driversLicense),
        detail("Reliable transportation", transportation),
      ],
    },
    ...(about
      ? [{ type: "section", text: { type: "mrkdwn", text: `*Tell us about yourself*\n${aboutText}` } }]
      : []),
    ...(recordId
      ? [
          {
            type: "actions",
            elements: [
              {
                type: "button",
                text: { type: "plain_text", text: "View in Airtable" },
                url: `https://airtable.com/${baseId}/${tableId}/${recordId}`,
              },
            ],
          },
        ]
      : []),
  ]);
  return NextResponse.json({ ok: true });
}
