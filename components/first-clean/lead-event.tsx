"use client";

import { useEffect } from "react";
import { LEAD_EVENT_STORAGE_KEY } from "@/lib/first-clean";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

// Fires the Pixel "Lead" only if a submission just left an event ID behind. The ID is
// removed as it's used, so a refresh or a direct visit sends nothing.
export default function LeadEvent() {
  useEffect(() => {
    let tries = 0;
    let timer: number | undefined;
    const fire = () => {
      // The Pixel snippet may load just after this page does.
      if (!window.fbq) {
        if (++tries < 50) timer = window.setTimeout(fire, 100);
        return;
      }
      try {
        const eventId = sessionStorage.getItem(LEAD_EVENT_STORAGE_KEY);
        if (!eventId) return;
        sessionStorage.removeItem(LEAD_EVENT_STORAGE_KEY);
        window.fbq("track", "Lead", {}, { eventID: eventId });
      } catch {}
    };
    fire();
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
