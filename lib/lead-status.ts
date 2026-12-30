// Shared by the dashboard's server and browser code. The names match Airtable's Status options.
export const LEAD_STATUSES = ["New lead", "In progress", "Won", "Lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  source: string;
  service: string;
  quote: number | null;
  status: LeadStatus | null;
  notes: string;
  receivedAt: string | null;
  optedOut: boolean;
}
