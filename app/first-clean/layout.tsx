import type { Metadata } from "next";
import CallBar from "@/components/first-clean/call-bar";

export const metadata: Metadata = {
  title: "50% Off Your First Clean | Sun Valley Cleaners",
  description:
    "50% off your first clean when you book a recurring service",
  robots: { index: false, follow: false },
};

export default function FirstCleanLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CallBar />
      {children}
    </>
  );
}
