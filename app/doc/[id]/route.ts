import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createServerSupabase(); // knows who is logged in

  // 1. find the document
  const { data: doc } = await supabase
    .from("documents").select("file_path").eq("id", id).single();
  if (!doc) return NextResponse.redirect(new URL("/", request.url));

  // 2. ask Storage for a link valid 60 seconds (refused if not allowed)
  const { data, error } = await supabase.storage
    .from("documents")
    .createSignedUrl(doc.file_path, 60);

  if (error || !data) {
    return NextResponse.redirect(new URL("/abonnement", request.url));
  }

  // 3. allowed: send the visitor to the PDF
  return NextResponse.redirect(data.signedUrl);
}