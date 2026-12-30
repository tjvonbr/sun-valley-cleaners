import "server-only";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/lead-status";

// Reads and updates the Airtable Leads table for the dashboard.
// Env: AIRTABLE_TOKEN (scopes data.records:read and data.records:write),
// AIRTABLE_LEADS_BASE_ID, AIRTABLE_LEADS_TABLE_ID.

const FIELDS = [
  "First name",
  "Last name",
  "Phone",
  "Email",
  "City",
  "Source",
  "Type",
  "Cadence",
  "Quote",
  "Status",
  "Notes",
  "Lead generated on",
  "Opted out of marketing campaigns?",
] as const;

const MAX_PAGES = 20; // 2,000 leads

type Fields = Partial<Record<(typeof FIELDS)[number], unknown>>;

async function airtable(path: string, init: RequestInit = {}) {
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_LEADS_BASE_ID;
  const tableId = process.env.AIRTABLE_LEADS_TABLE_ID;
  if (!token || !baseId || !tableId) throw new Error("Airtable leads are not configured");

  const res = await fetch(`https://api.airtable.com/v0/${baseId}/${tableId}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Airtable returned ${res.status}`);
  return res.json();
}

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

function toLead(id: string, f: Fields): Lead {
  const status = LEAD_STATUSES.find((s) => s === f.Status) ?? null;
  return {
    id,
    name: `${str(f["First name"])} ${str(f["Last name"])}`.trim() || "No name",
    phone: str(f.Phone),
    email: str(f.Email),
    city: str(f.City),
    source: str(f.Source),
    service: [str(f.Type), str(f.Cadence)].filter(Boolean).join(", "),
    quote: typeof f.Quote === "number" ? f.Quote : null,
    status,
    notes: str(f.Notes),
    receivedAt: str(f["Lead generated on"]) || null,
    optedOut: f["Opted out of marketing campaigns?"] === "Yes",
  };
}

/** Every lead, newest first. */
export async function listLeads(): Promise<Lead[]> {
  const leads: Lead[] = [];
  let offset: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const query = new URLSearchParams({
      pageSize: "100",
      "sort[0][field]": "Lead generated on",
      "sort[0][direction]": "desc",
    });
    FIELDS.forEach((field) => query.append("fields[]", field));
    if (offset) query.set("offset", offset);

    const data = (await airtable(`?${query}`)) as {
      records: Array<{ id: string; fields: Fields }>;
      offset?: string;
    };
    leads.push(...data.records.map((r) => toLead(r.id, r.fields)));
    offset = data.offset;
    if (!offset) return leads;
  }
  console.warn("[dashboard] Lead list cut off at", leads.length);
  return leads;
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<void> {
  await airtable(`/${id}`, { method: "PATCH", body: JSON.stringify({ fields: { Status: status } }) });
}
