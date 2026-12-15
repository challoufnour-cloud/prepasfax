// File: app/admin/actions.ts
"use server";

import { updateTag } from "next/cache";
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

  // tell Next.js: the cached chapter pages are out of date
  updateTag("documents");
  return { error: null };
}
