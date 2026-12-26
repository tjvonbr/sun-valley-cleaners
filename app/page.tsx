import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import {
  Star,
  ShieldCheck,
  MapPin,
  Phone,
  Sparkles,
  Droplets,
  Leaf,
  Smile,
  LogOut,
  LogIn,
  BedDouble,
  ArrowRight,
  ArrowUpRight,
  Check,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import ReviewsTheme from "@/components/reviews-theme";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "House Cleaning Service in Scottsdale, AZ | Sun Valley Cleaners",
  description:
    "Professional house cleaning in Scottsdale, AZ — recurring, deep, move-in/out, and Airbnb turnovers. Flat-rate pricing, insured and bonded. Free quote.",
  alternates: {
    canonical: "https://www.sunvalleycleaners.com",
  },
};

const services = [
  {
    title: "Standard Cleaning",
    icon: Sparkles,
    description:
      "A thorough, consistent clean for every room — dusting, vacuuming, mopping, and sanitizing.",
    href: "/services/house-cleaning",
  },
  {
    title: "Deep Cleaning",
    icon: Droplets,
    description:
      "Detailed top-to-bottom cleaning for seasonal refreshes, special occasions, and neglected spaces.",
    href: "/services/deep-cleaning",
  },
  {
    title: "Move-Out Cleaning",
    icon: LogOut,
    description:
      "Leave your home better than you found it. Walk away with your full deposit.",
    href: "/services/move-out-cleaning",
  },
    {
    title: "Move-In Cleaning",
    icon: LogIn,
    description:
      "A fresh start in an empty home — cabinets, appliances, and every surface sanitized.",
    href: "/services/move-in-cleaning",
  },
  {
    title: "Airbnb Cleaning",
    icon: BedDouble,
    description:
      "Quick, reliable turnovers between guests, with linens changed and every surface sanitized.",
    href: "/services/airbnb-cleaning",
  },
];

const reasons = [
  {
    title: "Locally rooted",
    description:
      "We live and work in the Phoenix metro, so we understand what Scottsdale's desert climate does to a home.",
    icon: MapPin,
  },
  {
    title: "Insured & bonded",
    description: "Peace of mind with every visit. Your home and our team are fully protected.",
    icon: ShieldCheck,
  },
  {
    title: "Eco-friendly supplies",
    description:
      "Effective, family-safe products that are gentle on your home, your pets, and the desert around it.",
    icon: Leaf,
  },
  {
    title: "Satisfaction guaranteed",
    description: "Not happy? We'll return and make it right at no cost to you.",
    icon: Smile,
  },
];

function Strata({ className }: { className?: string }) {
  // Canyon-wall stripes: the brand colors stacked like layers of rock.
  return (
    <div className={cn("relative z-10 flex h-3 w-full flex-col", className)} aria-hidden="true">
      <div className="flex-[3] bg-primary" />
      <div className="flex-[2] bg-secondary" />
      <div className="flex-[2] bg-terracotta" />
      <div className="flex-[1] bg-mesquite" />
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-background">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 pb-20 pt-14 lg:grid-cols-12 lg:gap-10 lg:pb-28 lg:pt-20">
            <div className="flex flex-col items-start gap-7 lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-accent">
                <span className="h-px w-8 bg-accent" />
                <MapPin className="h-4 w-4" />
                Serving Scottsdale, AZ
              </div>
              <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
                Top-rated <span className="italic text-primary">house cleaning</span> in
                Scottsdale, AZ
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-foreground/80 sm:text-xl">
                Reliable, detail-oriented cleaning tailored to Scottsdale homes. Let us handle the
                desert dust so you can enjoy your home.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/book-appointment"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-14 gap-2 rounded-full px-9 text-base shadow-lg shadow-primary/20"
                  )}
                >
                  Get a Free Quote
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:623-295-0506"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-14 gap-2 rounded-full border-foreground/25 bg-transparent px-8 text-base text-foreground hover:border-foreground hover:bg-foreground hover:text-background"
                  )}
                >
                  <Phone className="h-4 w-4" />
                  (623) 295-0506
                </a>
              </div>
            </div>

            <div className="relative lg:col-span-5">
              <div className="absolute -right-4 -top-4 h-full w-full rounded-t-full bg-secondary" />
              <div className="absolute -bottom-5 -left-5 hidden h-28 w-28 rounded-full bg-terracotta sm:block" />
              <Image
                src="/images/hero-scottsdale-home.jpg"
                height={1000}
                width={1500}
                alt="Bright, clean modern home interior in Scottsdale, AZ"
                className="relative h-[460px] w-full rounded-t-full object-cover lg:h-[600px]"
                priority
              />
            </div>
          </div>
        </div>
        <Strata />
      </section>

      {/* Trust bar */}
      <section className="bg-mesquite text-background">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: Star, label: "5-star rated" },
            { icon: ShieldCheck, label: "Insured & bonded" },
            { icon: MapPin, label: "Local & trusted" },
          ].map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center justify-center gap-3 font-display text-lg italic"
            >
              <item.icon className="h-5 w-5 text-secondary" />
              {item.label}
            </span>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="bg-background">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="py-12">
            <div id="featurable-7a3b5b2b-b657-4f4f-9b35-8fa43365d989" data-featurable-async />
            <Script
              src="https://cdn.featurable.com/widget/v2/embed.js"
              strategy="afterInteractive"
            />
            <ReviewsTheme widgetId="featurable-7a3b5b2b-b657-4f4f-9b35-8fa43365d989" />
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="bg-background pb-20 pt-8 lg:pb-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 className="font-display text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl lg:col-span-7">
              Services we offer
            </h2>
            <p className="text-lg text-foreground/75 lg:col-span-5">
              Flexible cleaning plans designed for busy Scottsdale households.
            </p>
          </div>
          <ul className="mt-14 border-t border-foreground/20">
            {services.map((service, i) => (
              <li key={service.title} className="border-b border-foreground/20">
                <Link
                  href={service.href}
                  className="group grid items-center gap-x-8 gap-y-2 px-2 py-8 transition-colors hover:bg-primary hover:text-primary-foreground md:grid-cols-12 md:px-6"
                >
                  <span className="font-display text-2xl italic text-terracotta transition-colors group-hover:text-secondary md:col-span-1">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="flex items-center gap-4 font-display text-3xl font-medium tracking-tight md:col-span-4 lg:text-4xl">
                    <service.icon className="hidden h-7 w-7 text-terracotta transition-colors group-hover:text-secondary sm:block" />
                    {service.title}
                  </h3>
                  <p className="text-base leading-relaxed text-foreground/75 transition-colors group-hover:text-primary-foreground/90 md:col-span-6">
                    {service.description}
                  </p>
                  <span className="hidden justify-self-end md:col-span-1 md:block">
                    <ArrowUpRight className="h-7 w-7 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why Us */}
      <section id="why-us" className="bg-secondary py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">
              Why Scottsdale families choose us
            </h2>
            <p className="mt-5 text-lg text-foreground/80">
              A cleaning partner you can trust with the details that matter.
            </p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason, i) => (
              <div
                key={reason.title}
                className={cn(
                  "flex flex-col rounded-3xl p-7",
                  i % 2 === 0 ? "bg-background" : "bg-card"
                )}
              >
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-terracotta text-background">
                  <reason.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 font-display text-2xl font-medium text-foreground">
                  {reason.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-foreground/75">
                  {reason.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="bg-background py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <div className="relative">
              <div className="absolute -bottom-4 -left-4 h-full w-full rounded-3xl bg-accent" />
              <Image
                src="/images/about-cleaning.jpg"
                height={933}
                width={1400}
                alt="Professional cleaner tidying a bright Scottsdale kitchen"
                className="relative h-[380px] w-full rounded-3xl object-cover lg:h-[500px]"
              />
            </div>
            <div>
              <h2 className="font-display text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">
                Scottsdale house cleaning, <span className="italic text-primary">done with care</span>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-foreground/80">
                We started Sun Valley Cleaners to give Scottsdale neighbors a reliable, friendly
                option for keeping their homes spotless. From dusty desert windows to busy family
                kitchens, we treat every room like it&apos;s our own.
              </p>
              <ul className="mt-8 space-y-4 text-lg text-foreground">
                {[
                  "Experienced, background-checked team",
                  "Transparent, flat-rate pricing",
                  "Flexible scheduling that fits your life",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-4">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Check className="h-4 w-4" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" className="relative overflow-hidden bg-primary">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-terracotta/60" />
        <div className="absolute -bottom-32 right-32 h-64 w-64 rounded-full bg-secondary/20" />
        <div className="relative mx-auto max-w-7xl px-5 py-24 sm:px-6 lg:px-8 lg:py-32">
          <h2 className="max-w-3xl font-display text-5xl font-medium leading-[1.05] tracking-tight text-primary-foreground sm:text-6xl lg:text-7xl">
            Ready for a <span className="italic text-secondary">cleaner</span> home?
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-primary-foreground/85 sm:text-xl">
            Get your free, no-obligation quote today and see why Scottsdale families trust us with
            their homes.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/book-appointment"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
                "h-14 gap-2 rounded-full bg-background px-9 text-base text-foreground hover:bg-secondary"
              )}
            >
              Get a Free Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="tel:623-295-0506"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-14 gap-2 rounded-full border-primary-foreground/40 bg-transparent px-8 text-base text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              )}
            >
              <Phone className="h-4 w-4" />
              (623) 295-0506
            </a>
          </div>
        </div>
        <Strata />
      </section>
    </main>
  );
}
