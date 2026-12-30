"use server";

import { revalidatePath } from "next/cache";
import { getDashboardUser } from "@/lib/auth";
import { markLeadQuoted } from "@/lib/follow-up-run";
import { LEAD_STATUSES } from "@/lib/lead-status";
import { updateLead } from "@/lib/leads";

const RECORD_ID = /^rec[A-Za-z0-9]{14}$/;

// Server actions can be called directly, so each one checks the user and the input itself.
export async function setLeadStatus(id: string, status: string): Promise<{ error?: string }> {
  if (!(await getDashboardUser())) return { error: "Please sign in again." };

  const valid = LEAD_STATUSES.find((s) => s === status);
  if (typeof id !== "string" || !RECORD_ID.test(id) || !valid) {
    return { error: "That change isn't valid." };
  }
  try {
    await updateLead(id, { Status: valid });
  } catch (error) {
    console.error("[dashboard] Status update failed:", error);
    return { error: "Couldn't save. Try again." };
  }
  revalidatePath("/dashboard");
  return {};
}

export async function stopFollowUp(id: string): Promise<{ error?: string }> {
  const user = await getDashboardUser();
  if (!user) return { error: "Please sign in again." };
  if (typeof id !== "string" || !RECORD_ID.test(id)) return { error: "That change isn't valid." };
  try {
    await updateLead(id, { "Follow-up": "Stopped", "Follow-up note": `Stopped by ${user}` });
  } catch (error) {
    console.error("[dashboard] Stopping follow-up failed:", error);
    return { error: "Couldn't stop the texts. Try again." };
  }
  revalidatePath("/dashboard");
  return {};
}

export async function markQuoted(id: string): Promise<{ error?: string }> {
  if (!(await getDashboardUser())) return { error: "Please sign in again." };
  if (typeof id !== "string" || !RECORD_ID.test(id)) return { error: "That change isn't valid." };
  try {
    const result = await markLeadQuoted(id);
    if (result.error) return result;
  } catch (error) {
    console.error("[dashboard] Marking quoted failed:", error);
    return { error: "Couldn't mark them quoted. Try again." };
  }
  revalidatePath("/dashboard");
  return {};
}
