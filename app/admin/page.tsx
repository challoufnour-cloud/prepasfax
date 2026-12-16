// File: app/admin/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import NextLink from "next/link";
import { createServerSupabase } from "@/lib/supabase-server";
import UploadForm from "@/components/upload-form";
import { deleteDocument, togglePremium } from "./actions";

export default function AdminPage() {
  return (
    <main className="p-10 max-w-3xl">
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

  // 4. all documents, newest first, with their chapter + subject
  const { data: documents } = await supabase
    .from("documents")
    .select("id, title, type, is_premium, file_path, chapters(title, year, subjects(name))")
    .order("created_at", { ascending: false });

  return (
    <>
      <h2 className="mt-8 text-xl font-semibold">Ajouter un document</h2>
      <UploadForm chapters={options} />

      <h2 className="mt-10 text-xl font-semibold">Documents ({documents?.length ?? 0})</h2>
      <table className="mt-2 w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">Titre</th>
            <th>Chapitre</th>
            <th>Type</th>
            <th>Accès</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(documents ?? []).map((d: any) => (
            <tr key={d.id} className="border-b">
              <td className="py-2">
                <a href={`/doc/${d.id}`} target="_blank" className="text-blue-600 underline">
                  {d.title}
                </a>
              </td>
              <td>
                {d.chapters?.subjects?.name} {d.chapters?.year === 1 ? "1ère" : "2ème"} ·{" "}
                {d.chapters?.title}
              </td>
              <td>{d.type}</td>
              <td>
                {/* click to switch free <-> premium */}
                <form action={togglePremium}>
                  <input type="hidden" name="id" value={d.id} />
                  <input type="hidden" name="is_premium" value={String(d.is_premium)} />
                  <button className="underline">{d.is_premium ? "🔒 Premium" : "Gratuit"}</button>
                </form>
              </td>
              <td>
                <form action={deleteDocument}>
                  <input type="hidden" name="id" value={d.id} />
                  <input type="hidden" name="file_path" value={d.file_path} />
                  <button className="text-red-600 underline">Supprimer</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
