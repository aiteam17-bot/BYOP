"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/components/action-form";
import { createClient } from "@/lib/supabase/server";

// Rename yourself: your profile and your name on every trip you're on.
// Both writes are limited to your own rows by row-level security.
export async function saveName(prev: ActionState, form: FormData): Promise<ActionState> {
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 60) return { error: "Names are 1 to 60 characters" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");
  const a = await supabase.from("profiles").update({ display_name: name }).eq("id", user.id);
  if (a.error) return { error: "That didn't work. Please try again." };
  const b = await supabase.from("trip_members").update({ display_name: name }).eq("user_id", user.id);
  if (b.error) return { error: "Saved your profile, but not on your trips. Please try again." };
  revalidatePath("/", "layout");
  return { done: (prev.done ?? 0) + 1, notice: "Saved." };
}
