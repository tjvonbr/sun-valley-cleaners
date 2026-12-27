"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, SelectHTMLAttributes, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  CITIES,
  CONSENT_TEXT,
  FREQUENCIES,
  FieldErrors,
  LEAD_EVENT_STORAGE_KEY,
  ONE_TIME,
  OTHER_CITY,
  PHONE_DISPLAY,
  PHONE_HREF,
  START_OPTIONS,
  TRACKING_KEYS,
  TRACKING_STORAGE_KEY,
  formatPhone,
  phoneDigits,
  validateLead,
} from "@/lib/first-clean";
import { cn } from "@/lib/utils";

// text-base (16px) stops iOS zooming in when a field is focused.
const inputClass =
  "mt-1 block h-12 w-full rounded-md border border-foreground/30 bg-white px-3 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive";

// Browsers can block storage (private mode, settings); the form must still work.
function readTracking(): Record<string, string> {
  let stored: Record<string, string> = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(TRACKING_STORAGE_KEY) ?? "{}");
  } catch {}
  const params = new URLSearchParams(window.location.search);
  // A new ad click replaces the whole set, so two campaigns are never mixed.
  if (TRACKING_KEYS.some((key) => params.get(key))) {
    stored = Object.fromEntries(TRACKING_KEYS.map((key) => [key, params.get(key) ?? ""]));
    try {
      sessionStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(stored));
    } catch {}
  }
  return stored;
}

// Reformats the phone number in place, keeping the cursor after the same digit.
function formatPhoneInput(event: FormEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const { value } = input;
  // A digit typed into a full number is refused, rather than pushing the last one off.
  const previous = input.dataset.previous ?? "";
  if (phoneDigits(value).length > 10 && phoneDigits(previous).length === 10) {
    const end = Math.max((input.selectionStart ?? value.length) - (value.length - previous.length), 0);
    input.value = previous;
    input.setSelectionRange(end, end);
    return;
  }
  const formatted = formatPhone(value);
  input.dataset.previous = formatted;
  if (formatted === value) return;
  const cursor = input.selectionStart ?? value.length;
  let end = formatted.length;
  if (cursor < value.length) {
    let digitsBefore = phoneDigits(value.slice(0, cursor)).length;
    for (end = 0; end < formatted.length && digitsBefore > 0; end++) {
      if (/\d/.test(formatted[end])) digitsBefore--;
    }
  }
  input.value = formatted;
  input.setSelectionRange(end, end);
}

// The browser's own arrow can't be moved in from the edge, so it's replaced.
function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className={cn(inputClass, "appearance-none pr-11")} />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2"
      />
    </div>
  );
}

function Field({
  name,
  label,
  error,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-1 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export default function LeadForm() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [frequency, setFrequency] = useState("");
  const [city, setCity] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");

  const oneTime = frequency === ONE_TIME;

  useEffect(() => {
    readTracking();
    setReady(true);
  }, []);

  const a11y = (name: keyof FieldErrors) => ({
    id: name,
    name,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  function showErrors(next: FieldErrors, message: string) {
    setErrors(next);
    setFormError(message);
    const first = Object.keys(next)[0];
    if (first) document.getElementById(first)?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const lead = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    const invalid = validateLead(lead);
    if (Object.keys(invalid).length) {
      showErrors(invalid, "Please fix the highlighted fields.");
      return;
    }

    showErrors({}, "");
    setSending(true);
    try {
      const res = await fetch("/api/first-clean", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, ...readTracking() }),
        signal: AbortSignal.timeout(30000),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showErrors(data.errors ?? {}, data.error ?? "Something went wrong.");
        setSending(false);
        return;
      }
      // The thank-you page consumes this to fire the Pixel's Lead event once.
      try {
        sessionStorage.setItem(LEAD_EVENT_STORAGE_KEY, data.eventId);
      } catch {}
      router.push("/first-clean/thank-you");
    } catch {
      setFormError(`We couldn't send your request. Please try again or call ${PHONE_DISPLAY}.`);
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
        <Field name="firstName" label="First name" error={errors.firstName}>
          <input
            {...a11y("firstName")}
            className={inputClass}
            autoComplete="given-name"
            maxLength={100}
          />
        </Field>
        <Field name="lastName" label="Last name" error={errors.lastName}>
          <input
            {...a11y("lastName")}
            className={inputClass}
            autoComplete="family-name"
            maxLength={100}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
        <Field name="phone" label="Phone" error={errors.phone}>
          <input
            {...a11y("phone")}
            className={inputClass}
            type="tel"
            autoComplete="tel"
            maxLength={30}
            onInput={formatPhoneInput}
          />
        </Field>
        <Field name="city" label="City" error={errors.city}>
          <Select
            {...a11y("city")}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="" disabled>
              Select
            </option>
            {[...CITIES, OTHER_CITY].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
      </div>
      {city === OTHER_CITY && (
        <Field name="otherCity" label="Which city?">
          <input id="otherCity" name="otherCity" className={inputClass} maxLength={100} />
        </Field>
      )}

      <Field name="frequency" label="How often?" error={errors.frequency}>
        <Select
          {...a11y("frequency")}
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
        >
          <option value="" disabled>
            Select one
          </option>
          {FREQUENCIES.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </Select>
      </Field>

      {oneTime && (
        <div role="status" className="rounded-md bg-secondary p-4 text-secondary-foreground">
          <p>This offer is for recurring cleaning, so it doesn&apos;t apply to a one-time clean.</p>
          <Link
            href="/book-appointment"
            className="mt-3 flex h-12 items-center justify-center rounded-md bg-primary font-semibold text-primary-foreground"
          >
            Book a one-time clean
          </Link>
        </div>
      )}

      <div className={cn("space-y-4", oneTime && "hidden")}>
        <Field name="start" label="When would you like to start?" error={errors.start}>
          <Select {...a11y("start")} defaultValue="">
            <option value="" disabled>
              Select one
            </option>
            {START_OPTIONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </Field>
        <Field name="notes" label="Anything you'd like us to know? (optional)">
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={1000}
            className={cn(inputClass, "h-auto py-2")}
          />
        </Field>

        {/* Honeypot: hidden from people, filled in by bots. */}
        <div aria-hidden className="absolute -left-[9999px]">
          <input name="fax_number" tabIndex={-1} autoComplete="off" />
        </div>

        <p className="text-center text-sm font-medium">
          Terms apply. We&apos;ll go over them on your call.
        </p>

        {formError && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={!ready || sending}
          className="h-14 w-full rounded-md bg-primary text-lg font-semibold text-primary-foreground disabled:opacity-60"
        >
          {sending ? "Sending…" : "Claim 50% off"}
        </button>

        <p className="text-xs leading-relaxed">{CONSENT_TEXT}</p>
        {/* New tab so a half-filled form isn't lost. */}
        <p className="text-xs">
          <a href="/privacy-policy" target="_blank" className="text-primary underline">
            Privacy Policy
          </a>
          {" · "}
          <a href="/terms-of-service" target="_blank" className="text-primary underline">
            Terms &amp; Conditions
          </a>
        </p>
      </div>

      <noscript>
        <p className="font-semibold">
          This form needs JavaScript. <a href={PHONE_HREF}>Call {PHONE_DISPLAY}</a> instead.
        </p>
      </noscript>
    </form>
  );
}
