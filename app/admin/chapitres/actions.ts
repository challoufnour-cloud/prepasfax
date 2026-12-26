// File: app/admin/chapitres/actions.ts
"use server";

import { updateTag, revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

function refresh() {
  updateTag("documents"); // chapter pages are cached with this tag
  revalidatePath("/admin", "layout");
}

export async function addChapter(formData: FormData) {
  const supabase = await requireAdmin();
  const subject = String(formData.get("subject_code"));
  const year = Number(formData.get("year"));
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  // put it at the end of the list
  const { data: last } = await supabase
    .from("chapters")
    .select("position")
    .eq("subject_code", subject)
    .eq("year", year)
    .order("position", { ascending: false })
    .limit(1);
  const position = (last?.[0]?.position ?? 0) + 1;

  await supabase.from("chapters").insert({ subject_code: subject, year, title, position });
  refresh();
}

export async function renameChapter(formData: FormData) {
  const supabase = await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  await supabase.from("chapters").update({ title }).eq("id", Number(formData.get("id")));
  refresh();
}

export async function deleteChapter(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  // safety: never delete a chapter that still has documents
  const { count } = await supabase
    .from("documents")
    .select("*", { count: "exact", head: true })
    .eq("chapter_id", id);
  if ((count ?? 0) > 0) return;
  await supabase.from("chapters").delete().eq("id", id);
  refresh();
}

// swap with the chapter above (dir = -1) or below (dir = 1)
export async function moveChapter(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  const dir = Number(formData.get("dir"));

  const { data: me } = await supabase
    .from("chapters").select("id, subject_code, year, position").eq("id", id).single();
  if (!me) return;

  let q = supabase
    .from("chapters")
    .select("id, position")
    .eq("subject_code", me.subject_code)
    .eq("year", me.year);
  q = dir < 0 ? q.lt("position", me.position) : q.gt("position", me.position);
  const { data: other } = await q.order("position", { ascending: dir > 0 }).limit(1);
  const o = other?.[0];
  if (!o) return;

  await supabase.from("chapters").update({ position: o.position }).eq("id", me.id);
  await supabase.from("chapters").update({ position: me.position }).eq("id", o.id);
  refresh();
}
