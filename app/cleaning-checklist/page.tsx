import { Metadata } from "next";
import Link from "next/link";
import CleaningChecklist from "@/components/cleaning-checklist";

export const metadata: Metadata = {
  title: "Cleaning Checklist | Sun Valley Cleaners",
  description:
    "See what's included in our Standard, Deep, and Move In/Out cleaning services. Compare our cleaning packages for every room in your home.",
};

export default function CleaningChecklistPage() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-primary">
      <div className="px-4 lg:px-16 py-10 lg:py-20 w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-6xl text-primary-foreground font-black mb-4">
            Cleaning Checklist
          </h1>
          <p className="text-background text-lg max-w-2xl mx-auto">
            See what&apos;s included in each of our cleaning packages. Select a
            room to view the detailed checklist.
          </p>
        </div>

        <CleaningChecklist />

        <div className="mt-10 max-w-2xl mx-auto bg-card rounded-lg shadow-lg px-6 py-5 text-center">
          <p className="text-muted-foreground">
            <span className="font-semibold text-primary">Our satisfaction guarantee:</span>{" "}
            We want you to love your clean! If anything was missed or doesn&apos;t
            look right, just let us know within 24 hours of your appointment
            and we&apos;ll make it right.
          </p>
        </div>

        <div className="mt-12 text-center space-y-4">
          <p className="text-background/80 max-w-2xl mx-auto">
            Learn more about each service:{" "}
            <Link href="/services/house-cleaning" className="underline text-background">
              Standard Cleaning
            </Link>
            {" | "}
            <Link href="/services/deep-cleaning" className="underline text-background">
              Deep Cleaning
            </Link>
            {" | "}
            <Link href="/services/move-cleaning" className="underline text-background">
              Move-in/Move-out Cleaning
            </Link>
            {" | "}
            <Link href="/services/airbnb-cleaning" className="underline text-background">
              Airbnb Cleaning
            </Link>
          </p>
          <p className="text-background mb-4">
            Ready to book your cleaning?
          </p>
          <a
            href="/book-appointment"
            className="inline-block bg-primary text-primary-foreground font-bold px-8 py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Book a Cleaning
          </a>
        </div>
      </div>
    </div>
  );
}
