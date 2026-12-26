import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Droplets,
  LogIn,
  LogOut,
  Mail,
  Phone,
  Sparkles,
  Sun,
} from "lucide-react";
import { LocationLinkItem, navigation } from "@/lib/consts";
import FooterSectionHeader from "./footer-section-header";

const linkClass =
  "flex items-center py-1.5 text-background/80 transition-colors hover:text-secondary";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Contact Us", href: "/contact" },
  { label: "Get a Quote", href: "/book-appointment" },
  { label: "Terms of Service", href: "/terms-of-service" },
];

const services = [
  { label: "Standard Cleaning", href: "/services/house-cleaning", icon: Sparkles },
  { label: "Deep Cleaning", href: "/services/deep-cleaning", icon: Droplets },
  { label: "Move-Out Cleaning", href: "/services/move-out-cleaning", icon: LogOut },
  { label: "Move-In Cleaning", href: "/services/move-in-cleaning", icon: LogIn },
  { label: "Airbnb Cleaning", href: "/services/airbnb-cleaning", icon: BedDouble },
];

export default function Footer() {
  return (
    <footer className="w-full bg-mesquite text-background">
      <div className="flex h-3 w-full flex-col" aria-hidden="true">
        <div className="flex-[3] bg-primary" />
        <div className="flex-[2] bg-secondary" />
        <div className="flex-[2] bg-terracotta" />
        <div className="flex-[1] bg-accent" />
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 border-b border-background/15 pb-12 md:flex-row md:items-center">
          <Link href="/" aria-label="Sun Valley Cleaners home" className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Sun className="h-6 w-6" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-3xl font-semibold tracking-tight">Sun Valley</span>
              <span className="mt-1.5 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                Cleaners
              </span>
            </span>
          </Link>
          <Link
            href="/book-appointment"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-secondary px-7 font-medium text-foreground transition-colors hover:bg-background"
          >
            Get a Free Quote
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-12 pt-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-2">
            <FooterSectionHeader title="Quick Links" />
            {quickLinks.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="lg:col-span-3">
            <FooterSectionHeader title="Services Provided" />
            {services.map((service) => (
              <Link key={service.href} href={service.href} className={linkClass}>
                <service.icon className="mr-3 size-4 text-terracotta" />
                {service.label}
              </Link>
            ))}
          </div>

          <div className="lg:col-span-2">
            <FooterSectionHeader title="Service Areas" />
            {navigation.locations.map((location: LocationLinkItem) => (
              <Link href={location.href} className={linkClass} key={location.name}>
                {location.name}
              </Link>
            ))}
          </div>

          <div className="sm:col-span-2 lg:col-span-5">
            <FooterSectionHeader title="Contact Us" />
            <div className="flex flex-col gap-1">
              <a href="tel:623-295-0506" className={contactClass}>
                <Phone className="mr-3 h-4 w-4 text-terracotta" />
                (623) 295-0506
              </a>
              <a href="mailto:hello@sunvalleycleaners.com" className={contactClass}>
                <Mail className="mr-3 h-4 w-4 text-terracotta" />
                hello@sunvalleycleaners.com
              </a>
            </div>
            <iframe
              title="Sun Valley Cleaners on Google Maps"
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d426064.1028127747!2d-112.3192225!3d33.4590543!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2ebef90fa543f995%3A0xb1810327e8cc3751!2sSun%20Valley%20Cleaners!5e0!3m2!1sen!2sin!4v1752485922160!5m2!1sen!2sin"
              className="mt-6 h-56 w-full rounded-2xl border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-background/15 pt-6 text-sm text-background/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Sun Valley Cleaners. All rights reserved.</p>
          <Link href="/privacy-policy" className="transition-colors hover:text-secondary">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}

const contactClass = "flex items-center py-1.5 text-background/80 transition-colors hover:text-secondary";
