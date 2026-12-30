import { getServerSession, type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { redirect } from "next/navigation";

// Sign-in for /dashboard: Google accounts only. The email must be on the company domain AND
// be listed in DASHBOARD_ALLOWED_EMAILS (comma-separated). An empty list lets nobody in.
// Env: DASHBOARD_ALLOWED_EMAILS, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, NEXTAUTH_SECRET,
// NEXTAUTH_URL (https://app.sunvalleycleaners.com in production).

export const SIGN_IN_PATH = "/dashboard/sign-in";
const COMPANY_DOMAIN = "@sunvalleycleaners.com";

export function isAllowedEmail(email: string | null | undefined): boolean {
  const wanted = email?.trim().toLowerCase();
  if (!wanted?.endsWith(COMPANY_DOMAIN)) return false;
  return (process.env.DASHBOARD_ALLOWED_EMAILS ?? "")
    .split(",")
    .some((entry) => entry.trim().toLowerCase() === wanted);
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: { params: { prompt: "select_account" } },
    }),
  ],
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: SIGN_IN_PATH, error: SIGN_IN_PATH },
  callbacks: {
    signIn({ account, profile }) {
      const verified = (profile as { email_verified?: boolean } | undefined)?.email_verified === true;
      return account?.provider === "google" && verified && isAllowedEmail(profile?.email);
    },
  },
};

// Returns the signed-in person's email, or null. The list is checked again here, not only at
// sign-in, so removing someone cuts them off even if their session hasn't expired.
export async function getDashboardUser(): Promise<string | null> {
  const email = (await getServerSession(authOptions))?.user?.email;
  return email && isAllowedEmail(email) ? email : null;
}

// Every dashboard page and server action that touches lead data must call this first.
export async function requireDashboardUser(): Promise<string> {
  return (await getDashboardUser()) ?? redirect(SIGN_IN_PATH);
}
