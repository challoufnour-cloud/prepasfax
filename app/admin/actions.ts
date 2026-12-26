// File: app/admin/actions.ts
"use server";

import { updateTag, revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase-server";

// Called from the upload form, runs on the server.
export async function createDocument(input: {
  chapterId: number;
  title: string;
  type: string;
  isPremium: boolean;
  filePath: string;
}) {
  const supabase = await createServerSupabase();

  const { error } = await supabase.from("documents").insert({
    chapter_id: input.chapterId,
    title: input.title,
    type: input.type,
    is_premium: input.isPremium,
    file_path: input.filePath,
  });

  if (error) return { error: error.message };

  updateTag("documents");   // refresh the cached chapter pages
  revalidatePath("/admin", "layout"); // refresh the documents list below the form
  return { error: null };
}

// Delete a document: the PDF in Storage + the row in the database
export async function deleteDocument(formData: FormData) {
  const supabase = await createServerSupabase();
  const id = Number(formData.get("id"));
  const filePath = String(formData.get("file_path"));

  await supabase.storage.from("documents").remove([filePath]);
  const { error } = await supabase.from("documents").delete().eq("id", id);
  if (error) throw new Error(error.message);

  updateTag("documents");
  revalidatePath("/admin", "layout");
}

// Switch a document between free and premium
export async function togglePremium(formData: FormData) {
  const supabase = await createServerSupabase();
  const id = Number(formData.get("id"));
  const isPremium = formData.get("is_premium") === "true";

  const { error } = await supabase
    .from("documents")
    .update({ is_premium: !isPremium })
    .eq("id", id);
  if (error) throw new Error(error.message);

  updateTag("documents");
  revalidatePath("/admin", "layout");
}
