// File: app/admin/abonnements/actions.ts   (v2: + approve / reject payment requests)
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { getPlan } from "@/lib/plans";

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/espace");
}

// ---------- manual subscription (kept from before) ----------
export async function addSubscription(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("subscriptions").insert({
    user_id: formData.get("user_id"),
    section_code: formData.get("section_code"),
    year: Number(formData.get("year")),
    ends_at: formData.get("ends_at"),
  });
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteSubscription(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("subscriptions").delete().eq("id", Number(formData.get("id")));
  if (error) throw new Error(error.message);
  refresh();
}

// ---------- payment requests ----------
export async function approveRequest(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));

  const { data: req, error: readErr } = await supabase
    .from("payment_requests")
    .select("id, user_id, section_code, year, plan, status")
    .eq("id", id)
    .single();
  if (readErr || !req) throw new Error(readErr?.message ?? "Demande introuvable");
  if (req.status !== "pending") return; // already handled

  const plan = getPlan(req.plan);
  const months = plan?.months ?? 1;

  // start from today, or from the end of a subscription that is still active
  const todayIso = new Date().toISOString().slice(0, 10);
  const { data: current } = await supabase
    .from("subscriptions")
    .select("ends_at")
    .eq("user_id", req.user_id)
    .gte("ends_at", todayIso)
    .order("ends_at", { ascending: false })
    .limit(1);
  const start = new Date(current?.[0]?.ends_at ?? todayIso);
  start.setMonth(start.getMonth() + months);
  const endsAt = start.toISOString().slice(0, 10);

  const { error: subErr } = await supabase.from("subscriptions").insert({
    user_id: req.user_id,
    section_code: req.section_code,
    year: req.year,
    ends_at: endsAt,
  });
  if (subErr) throw new Error(subErr.message);

  const { error } = await supabase
    .from("payment_requests")
    .update({ status: "approved", reviewed_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function rejectRequest(formData: FormData) {
  const supabase = await requireAdmin();
  const note = String(formData.get("note") ?? "").trim() || null;
  const { error } = await supabase
    .from("payment_requests")
    .update({ status: "rejected", admin_note: note, reviewed_at: new Date().toISOString() })
    .eq("id", Number(formData.get("id")))
    .eq("status", "pending");
  if (error) throw new Error(error.message);
  refresh();
}
