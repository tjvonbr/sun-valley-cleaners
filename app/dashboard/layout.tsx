import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | Sun Valley Cleaners",
  robots: { index: false, follow: false },
};

// Layouts don't re-run on every navigation, so the sign-in check lives in each page instead.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-screen max-w-5xl px-4 py-8">{children}</main>;
}
