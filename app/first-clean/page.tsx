import Script from "next/script";
import LeadForm from "@/components/first-clean/lead-form";
import ReviewsTheme from "@/components/reviews-theme";
import { OFFER_HEADLINE } from "@/lib/first-clean";

const steps = [
  { title: "Send your request", text: "Tell us how often you want cleaning and when you would like to start." },
  { title: "We get in touch", text: "We talk through your cleaning needs and give you your quote." },
  { title: "Start cleaning", text: "Your first clean is 50% off." },
];

// TODO: replace with real photos before launch.
const photos = ["Job photo 1", "Job photo 2", "Job photo 3", "Job photo 4"];
// The same Featurable reviews widget as the home page.
const REVIEWS_WIDGET_ID = "featurable-7a3b5b2b-b657-4f4f-9b35-8fa43365d989";

export default function FirstCleanPage() {
  return (
    <main className="mx-auto max-w-xl space-y-12 px-4 pb-12">
      <section className="pt-5">
        <h1 className="text-3xl leading-tight sm:text-4xl">{OFFER_HEADLINE}</h1>
        <div id="form" className="mt-5 scroll-mt-20 rounded-lg border bg-card p-4">
          <LeadForm />
        </div>
      </section>

      <section>
        <h2 className="text-2xl">How it works</h2>
        <ol className="mt-4 space-y-3">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-3 rounded-lg bg-secondary p-4 text-secondary-foreground">
              <span className="font-display text-2xl leading-none">{i + 1}</span>
              <div>
                <h3 className="text-lg">{step.title}</h3>
                <p className="text-sm">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-2xl">Our work</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {photos.map((photo) => (
            <div
              key={photo}
              className="flex aspect-square items-center justify-center rounded-lg border-2 border-dashed border-primary p-2 text-center text-sm"
            >
              [PLACEHOLDER: {photo}]
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Reviews">
        <h2 className="text-2xl">Reviews</h2>
        <div className="mt-4">
          <div id={REVIEWS_WIDGET_ID} data-featurable-async />
          {/* Loaded once the page is idle so it doesn't slow down the form. */}
          <Script src="https://cdn.featurable.com/widget/v2/embed.js" strategy="lazyOnload" />
          <ReviewsTheme widgetId={REVIEWS_WIDGET_ID} listOnly />
        </div>
      </section>

      <p className="text-center">
        <a
          href="#form"
          className="flex h-14 items-center justify-center rounded-md bg-primary text-lg font-semibold text-primary-foreground"
        >
          Back to the form
        </a>
      </p>

      <footer className="text-center text-xs">
        <p>Sun Valley Cleaners</p>
        <p className="mt-1">
          <a href="/privacy-policy" className="text-primary underline">
            Privacy Policy
          </a>
          {" · "}
          <a href="/terms-of-service" className="text-primary underline">
            Terms &amp; Conditions
          </a>
        </p>
      </footer>
    </main>
  );
}
