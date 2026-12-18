// File: app/espace/profil/actions.ts
"use server";

import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase-server";

export async function updateProfile(formData: FormData) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const phone = String(formData.get("phone") ?? "").replace(/\s/g, "");
  const section = String(formData.get("section_code") ?? "");
  const year = Number(formData.get("year"));

  if (!/^[2-9]\d{7}$/.test(phone) || !["MP", "PC", "PT", "BG"].includes(section) || ![1, 2].includes(year)) {
    redirect("/espace/profil?erreur=1");
  }

  await supabase
    .from("profiles")
    .update({
      first_name: String(formData.get("first_name") ?? "").trim(),
      last_name: String(formData.get("last_name") ?? "").trim(),
      phone,
      section_code: section,
      year,
    })
    .eq("id", user.id);

  redirect("/espace");
}
