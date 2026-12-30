"use client";

import { useState, useTransition } from "react";
import { setLeadStatus } from "@/app/dashboard/actions";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/lead-status";

export default function StatusSelect({
  id,
  name,
  status,
}: {
  id: string;
  name: string;
  status: LeadStatus | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  return (
    <div className="text-right">
      <select
        aria-label={`Status for ${name}`}
        className="h-9 rounded-md border bg-background px-2 text-sm disabled:opacity-50"
        value={status ?? ""}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value;
          setError("");
          startTransition(async () => {
            try {
              const result = await setLeadStatus(id, next);
              if (result.error) setError(result.error);
            } catch {
              setError("Couldn't save. Try again.");
            }
          });
        }}
      >
        {!status && (
          <option value="" disabled>
            No status
          </option>
        )}
        {LEAD_STATUSES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
