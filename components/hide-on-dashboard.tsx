"use client";

import { usePathname } from "next/navigation";

// Keeps the ad pixel off the private dashboard.
export default function HideOnDashboard({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/dashboard") ? null : <>{children}</>;
}
