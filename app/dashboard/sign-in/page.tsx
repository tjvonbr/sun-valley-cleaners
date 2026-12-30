import { redirect } from "next/navigation";
import { SignInButton } from "@/components/dashboard/auth-buttons";
import { getDashboardUser } from "@/lib/auth";

export default async function SignInPage({ searchParams }: { searchParams: { error?: string } }) {
  if (await getDashboardUser()) redirect("/dashboard");

  return (
    <div className="mx-auto mt-24 max-w-sm rounded-lg border bg-card p-6 text-center">
      <h1 className="text-2xl">Sun Valley dashboard</h1>
      <p className="mt-2 text-sm text-muted-foreground">Sign in with your approved @sunvalleycleaners.com account.</p>
      {searchParams.error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {searchParams.error === "AccessDenied"
            ? "That Google account isn't approved for this dashboard."
            : "Sign-in didn't work. Please try again."}
        </p>
      )}
      <div className="mt-6">
        <SignInButton />
      </div>
    </div>
  );
}
