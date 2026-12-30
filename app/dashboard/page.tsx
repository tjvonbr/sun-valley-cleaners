import Link from "next/link";
import { SignOutButton } from "@/components/dashboard/auth-buttons";
import FollowUpStatus from "@/components/dashboard/follow-up-status";
import StatusSelect from "@/components/dashboard/status-select";
import { requireDashboardUser } from "@/lib/auth";
import { textCount } from "@/lib/follow-up";
import { LEAD_STATUSES, type Lead } from "@/lib/lead-status";
import { listLeads } from "@/lib/leads";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const DATE = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Phoenix",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});
const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function LeadCard({ lead }: { lead: Lead }) {
  const details = [lead.source, lead.city, lead.service, lead.quote !== null ? USD.format(lead.quote) : ""];
  const received = lead.receivedAt ? new Date(lead.receivedAt) : null;
  return (
    <li className="rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl">{lead.name}</h2>
          <p className="text-sm text-muted-foreground">
            {received && !Number.isNaN(received.getTime()) ? DATE.format(received) : "No date"}
          </p>
        </div>
        <StatusSelect id={lead.id} name={lead.name} status={lead.status} />
      </div>
      <p className="mt-2 text-sm">{details.filter(Boolean).join(" · ")}</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
        {lead.phone && (
          <a className="text-primary underline-offset-4 hover:underline" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>
            {lead.phone}
          </a>
        )}
        {lead.email && (
          <a className="break-all text-primary underline-offset-4 hover:underline" href={`mailto:${lead.email}`}>
            {lead.email}
          </a>
        )}
        {lead.calledAt && (
          <span className="font-normal text-muted-foreground">Called us {DATE.format(new Date(lead.calledAt))}</span>
        )}
        {lead.optedOut && <span className="text-destructive">Opted out of marketing</span>}
      </p>
      <FollowUpStatus lead={lead} total={textCount(lead)} />
      {lead.notes && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-muted-foreground">Notes</summary>
          <p className="mt-1 whitespace-pre-wrap break-words">{lead.notes}</p>
        </details>
      )}
    </li>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { status?: string | string[] };
}) {
  const user = await requireDashboardUser();

  let leads: Lead[] | null = null;
  try {
    leads = await listLeads();
  } catch (error) {
    console.error("[dashboard] Could not load leads:", error);
  }

  const selected = LEAD_STATUSES.find((s) => s === searchParams.status);
  const shown = leads?.filter((lead) => !selected || lead.status === selected) ?? [];
  const tabs = [
    { label: "All", href: "/dashboard", active: !selected, count: leads?.length ?? 0 },
    ...LEAD_STATUSES.map((status) => ({
      label: status,
      href: `/dashboard?status=${encodeURIComponent(status)}`,
      active: selected === status,
      count: leads?.filter((lead) => lead.status === status).length ?? 0,
    })),
  ];

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Leads</h1>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="break-all">{user}</span>
          <SignOutButton />
        </div>
      </header>

      {leads === null ? (
        <p role="alert" className="mt-6 rounded-lg border border-destructive p-4">
          Couldn&apos;t load leads from Airtable. Refresh to try again.
        </p>
      ) : (
        <>
          <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <Link
                key={tab.label}
                href={tab.href}
                aria-current={tab.active ? "page" : undefined}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm",
                  tab.active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
                )}
              >
                {tab.label} ({tab.count})
              </Link>
            ))}
          </nav>
          {shown.length ? (
            <ul className="mt-4 space-y-3">
              {shown.map((lead) => (
                <LeadCard key={lead.id} lead={lead} />
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-muted-foreground">No leads here.</p>
          )}
        </>
      )}
    </>
  );
}
