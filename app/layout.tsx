import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import HideOnLanding from "@/components/hide-on-landing";
import HideOnDashboard from "@/components/hide-on-dashboard";
import MetaPixel from "@/components/meta-pixel";
import { cn } from "@/lib/utils";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(dmSans.className, dmSans.variable, fraunces.variable)}>
        <HideOnLanding>
          <Header />
        </HideOnLanding>
        {children}
        <HideOnLanding>
          <Footer />
        </HideOnLanding>
        <HideOnDashboard>
          <MetaPixel />
        </HideOnDashboard>
      </body>
    </html>
  );
}
