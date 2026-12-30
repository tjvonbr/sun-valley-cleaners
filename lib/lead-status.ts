// Shared by the dashboard's server and browser code. The names match Airtable's Status options.
export const LEAD_STATUSES = ["New lead", "In progress", "Won", "Lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
  id: string;
  firstName: string;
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
  /** When the closer last marked them quoted. Set means they get the quote texts, not the 7 daily ones. */
  quotedAt: string | null;
  /** Their call to us that lets a lead without a consent record get automatic texts. */
  calledAt: string | null;
  optedOut: boolean;
  hasConsent: boolean;
  followUp: {
    state: "Active" | "Stopped" | "Finished" | null;
    textsSent: number;
    lastTextAt: string | null;
    note: string;
  };
}
