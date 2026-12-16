// File: app/admin/abonnements/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase-server";

// The database rules (RLS) already make sure only an admin can do this.

export async function addSubscription(formData: FormData) {
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("subscriptions").insert({
    user_id: formData.get("user_id"),
    section_code: formData.get("section_code"),
    year: Number(formData.get("year")),
    ends_at: formData.get("ends_at"),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/abonnements"); // re-render the page with the new row
}

export async function deleteSubscription(formData: FormData) {
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", Number(formData.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/abonnements");
}
