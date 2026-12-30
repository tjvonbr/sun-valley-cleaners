"use server";

import { revalidatePath } from "next/cache";
import { getDashboardUser } from "@/lib/auth";
import { LEAD_STATUSES } from "@/lib/lead-status";
import { updateLeadStatus } from "@/lib/leads";

// Server actions can be called directly, so this checks the user and the input itself.
export async function setLeadStatus(id: string, status: string): Promise<{ error?: string }> {
  if (!(await getDashboardUser())) return { error: "Please sign in again." };

  const valid = LEAD_STATUSES.find((s) => s === status);
  if (typeof id !== "string" || !/^rec[A-Za-z0-9]{14}$/.test(id) || !valid) {
    return { error: "That change isn't valid." };
  }
  try {
    await updateLeadStatus(id, valid);
  } catch (error) {
    console.error("[dashboard] Status update failed:", error);
    return { error: "Couldn't save. Try again." };
  }
  revalidatePath("/dashboard");
  return {};
}
