"use client";

import { usePathname } from "next/navigation";

// Ad landing pages have no site navigation, so the shared header and footer are left out.
export default function HideOnLanding({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/first-clean") ? null : <>{children}</>;
}
