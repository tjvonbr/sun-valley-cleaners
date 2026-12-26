import { Phone } from "lucide-react";
import { PHONE_DISPLAY, PHONE_HREF } from "@/lib/first-clean";

// The landing pages' only header: name and tap-to-call, no navigation.
export default function CallBar() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-2">
        <p className="font-display text-lg font-medium leading-tight">Sun Valley Cleaners</p>
        <a
          href={PHONE_HREF}
          className="flex h-11 shrink-0 items-center gap-2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground"
        >
          <Phone aria-hidden className="h-4 w-4" />
          {PHONE_DISPLAY}
        </a>
      </div>
    </header>
  );
}
