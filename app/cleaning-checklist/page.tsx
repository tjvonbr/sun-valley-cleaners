import { Metadata } from "next";
import Link from "next/link";
import CleaningChecklist from "@/components/cleaning-checklist";

export const metadata: Metadata = {
  title: "Cleaning Checklist | Sun Valley Cleaners",
  description:
    "See what's included in our Standard, Deep, and Move In/Out cleaning services. Compare our cleaning packages for every room in your home.",
};

const services = [
  { href: "/services/house-cleaning", label: "Standard Cleaning" },
  { href: "/services/deep-cleaning", label: "Deep Cleaning" },
  { href: "/services/move-cleaning", label: "Move-in/Move-out Cleaning" },
  { href: "/services/airbnb-cleaning", label: "Airbnb Cleaning" },
];

export default function CleaningChecklistPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-10 px-4 py-10 lg:py-16">
      <div className="text-center">
        <h1 className="text-3xl leading-tight sm:text-5xl">Cleaning Checklist</h1>
        <p className="mx-auto mt-3 max-w-xl sm:text-lg">
          See what&apos;s included in each of our cleaning packages. Select a
          room to view the detailed checklist.
        </p>
      </div>

      <CleaningChecklist />

      <div className="rounded-lg bg-secondary p-5 text-center text-secondary-foreground">
        <h2 className="text-2xl">Our satisfaction guarantee</h2>
        <p className="mt-2">
          We want you to love your clean! If anything was missed or doesn&apos;t
          look right, just let us know within 24 hours of your appointment and
          we&apos;ll make it right.
        </p>
      </div>

      <div className="text-center">
        <h2 className="text-2xl">Ready to book your cleaning?</h2>
        <Link
          href="/book-appointment"
          className="mt-4 flex h-14 items-center justify-center rounded-md bg-primary text-lg font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:mx-auto sm:max-w-sm"
        >
          Book a Cleaning
        </Link>
      </div>

      <div className="text-center text-sm">
        <p>Learn more about each service:</p>
        <ul className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-2">
          {services.map((service) => (
            <li key={service.href}>
              <Link href={service.href} className="text-primary underline">
                {service.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
