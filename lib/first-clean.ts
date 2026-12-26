// Shared by the /first-clean form and its API route.

export const PHONE_DISPLAY = "623-295-0506";
export const PHONE_HREF = "tel:+16232950506";

export const OFFER_HEADLINE = "50% off your first clean when you book a recurring service";

export const ONE_TIME = "one-time";

// `value` is what the form submits and what's stored in Airtable's Cadence field.
export const FREQUENCIES = [
  { value: "Weekly", label: "Weekly" },
  { value: "Biweekly", label: "Every 2 weeks" },
  { value: "Monthly", label: "Monthly" },
  { value: ONE_TIME, label: "One time only" },
];
export const CITIES = [
  "Arcadia",
  "Chandler",
  "Fountain Hills",
  "Gilbert",
  "Mesa",
  "Paradise Valley",
  "Phoenix",
  "Queen Creek",
  "Scottsdale",
  "Tempe",
];
export const OTHER_CITY = "Other";
export const START_OPTIONS = [
  "As soon as possible",
  "Within 2 weeks",
  "Within a month",
  "Just exploring",
];

// Carried over from the Jotform on /book-appointment, with the business name corrected.
// TODO(legal): have this wording reviewed before the page goes live.
export const CONSENT_TEXT =
  "By submitting this form, you are agreeing to receive calls and text messages from Sun Valley Cleaners at the phone number provided regarding my inquiry, cleaning estimates, scheduling, and services. Message and data rates may apply. Message frequency varies. Reply STOP to opt out of text messages. Consent is not a condition of purchase. See our Privacy Policy and Terms & Conditions below.";

export const TRACKING_KEYS = ["utm_source", "utm_campaign", "utm_content", "fbclid"] as const;

// sessionStorage keys
export const TRACKING_STORAGE_KEY = "first-clean-tracking";
export const LEAD_EVENT_STORAGE_KEY = "first-clean-lead-event";

export type FieldErrors = Partial<
  Record<"frequency" | "city" | "start" | "firstName" | "lastName" | "phone", string>
>;

// Returns the 10-digit US number, or "" if it isn't one.
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return /^[2-9]\d{9}$/.test(digits) ? digits : "";
}

// Digits only, without a leading US country code.
export const phoneDigits = (input: string) => input.replace(/\D/g, "").replace(/^1/, "");

// Formats as xxx-xxx-xxxx, including while it's still being typed. Keeps at most 10 digits.
export function formatPhone(input: string): string {
  const digits = phoneDigits(input).slice(0, 10);
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].filter(Boolean).join("-");
}

export function validateLead(lead: Record<string, string>): FieldErrors {
  const errors: FieldErrors = {};
  if (!lead.firstName) errors.firstName = "Enter your first name.";
  if (!lead.lastName) errors.lastName = "Enter your last name.";
  if (!normalizePhone(lead.phone)) errors.phone = "Enter a 10-digit US phone number.";
  if (lead.city === OTHER_CITY ? !lead.otherCity : !CITIES.includes(lead.city)) {
    errors.city = "Tell us your city.";
  }
  if (!FREQUENCIES.some((f) => f.value === lead.frequency)) {
    errors.frequency = "Choose how often you'd like cleaning.";
  }
  if (!START_OPTIONS.includes(lead.start)) errors.start = "Choose when you'd like to start.";
  return errors;
}
