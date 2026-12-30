"use client";

import { useState, useTransition } from "react";
import { markQuoted, stopFollowUp } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import type { Lead } from "@/lib/lead-status";

/** Shows where a lead's automatic texts are, with buttons to stop them or mark the lead quoted. */
export default function FollowUpStatus({ lead, total }: { lead: Lead; total: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const { id, name, followUp, quotedAt, status } = lead;
  const active = followUp.state === "Active";
  // Offered again after the quote texts end, for when the closer sends a new price.
  const canQuote = status !== "Won" && status !== "Lost" && !(active && quotedAt);
  if (!followUp.state && !canQuote) return null;

  const run = (action: (id: string) => Promise<{ error?: string }>) => {
    setError("");
    startTransition(async () => {
      try {
        const result = await action(id);
        if (result.error) setError(result.error);
      } catch {
        setError("Couldn't save. Try again.");
      }
    });
  };

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      {followUp.state && (
        <span>
          {quotedAt ? "Quote texts" : "Daily texts"}: {followUp.state.toLowerCase()}, {followUp.textsSent} of {total} sent
          {followUp.note && ` (${followUp.note})`}
        </span>
      )}
      {active && (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          aria-label={`Stop texts to ${name}`}
          onClick={() => run(stopFollowUp)}
        >
          Stop texts
        </Button>
      )}
      {canQuote && (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          aria-label={quotedAt ? `Mark ${name} quoted again` : `Mark ${name} quoted`}
          onClick={() => run(markQuoted)}
        >
          {quotedAt ? "Mark quoted again" : "Mark quoted"}
        </Button>
      )}
      {error && (
        <span role="alert" className="text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}
