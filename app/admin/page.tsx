// File: app/admin/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import NextLink from "next/link";
import { createServerSupabase } from "@/lib/supabase-server";
import UploadForm from "@/components/upload-form";

export default function AdminPage() {
  return (
    <main className="p-10 max-w-xl">
      <h1 className="text-3xl font-bold">Espace admin</h1>
      <NextLink href="/admin/abonnements" className="text-blue-600 underline">
        Gérer les abonnements →
      </NextLink>
      <Suspense fallback={<p className="mt-4 text-gray-400">Chargement…</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}

async function AdminContent() {
  await connection(); // depends on who is logged in
  const supabase = await createServerSupabase();

  // 1. who is logged in?
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <p className="mt-4">Connecte-toi d'abord.</p>;

  // 2. is this person an admin?
  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") {
    return <p className="mt-4 text-red-600">Accès réservé aux administrateurs.</p>;
  }

  // 3. all chapters, for the dropdown list
  const { data: chapters } = await supabase
    .from("chapters")
    .select("id, title, year, subjects(name)")
    .order("subject_code")
    .order("year")
    .order("position");

  const options = (chapters ?? []).map((c: any) => ({
    id: c.id,
    label: `${c.subjects.name} · ${c.year === 1 ? "1ère" : "2ème"} année · ${c.title}`,
  }));

  return <UploadForm chapters={options} />;
}
