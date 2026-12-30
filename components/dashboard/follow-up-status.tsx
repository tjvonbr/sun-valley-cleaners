"use client";

import { useState, useTransition } from "react";
import { stopFollowUp } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import type { Lead } from "@/lib/lead-status";

export default function FollowUpStatus({
  id,
  name,
  followUp,
}: {
  id: string;
  name: string;
  followUp: Lead["followUp"];
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  if (!followUp.state) return null;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span>
        Automatic texts: {followUp.state.toLowerCase()}, {followUp.textsSent} of 7 sent
        {followUp.note && ` (${followUp.note})`}
      </span>
      {followUp.state === "Active" && (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          aria-label={`Stop texts to ${name}`}
          onClick={() => {
            setError("");
            startTransition(async () => {
              try {
                const result = await stopFollowUp(id);
                if (result.error) setError(result.error);
              } catch {
                setError("Couldn't stop the texts. Try again.");
              }
            });
          }}
        >
          Stop texts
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
