"use client";

import { usePathname } from "next/navigation";

// Ad landing pages have no site navigation, so the shared header and footer are left out.
// The private dashboard leaves them out too.
export default function HideOnLanding({ children }: { children: React.ReactNode }) {
  return /^\/(first-clean|dashboard)/.test(usePathname()) ? null : <>{children}</>;
}
