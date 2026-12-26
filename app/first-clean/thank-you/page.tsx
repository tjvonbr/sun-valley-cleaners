import LeadEvent from "@/components/first-clean/lead-event";
import { PHONE_DISPLAY, PHONE_HREF } from "@/lib/first-clean";

export default function ThankYouPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-12 text-center">
      <LeadEvent />
      <h1 className="text-3xl">Thanks, we got your request</h1>
      <p className="mt-3">We&apos;ll be in touch to talk through your cleaning and your quote.</p>
      <p className="mt-6">
        Want to talk now?{" "}
        <a href={PHONE_HREF} className="font-semibold text-primary underline">
          Call {PHONE_DISPLAY}
        </a>
      </p>
    </main>
  );
}
