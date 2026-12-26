// File: app/admin/documents/page.tsx  (moved here from app/admin/page.tsx)
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import UploadForm from "@/components/upload-form";
import { deleteDocument, togglePremium } from "../actions";

export default function AdminDocumentsPage() {
  return (
    <Suspense fallback={<p className="text-gray-400">Chargement…</p>}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  const supabase = await requireAdmin();

  // 3. all chapters, for the dropdown list
  const { data: chapters } = await supabase
    .from("chapters")
    .select("id, title, year, subject_code, subjects(name)")
    .order("subject_code")
    .order("year")
    .order("position");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const options = (chapters ?? []).map((c: any) => ({
    id: c.id,
    title: c.title,
    year: c.year,
    subject_code: c.subject_code,
    subject_name: c.subjects.name,
  }));

  // 4. all documents, newest first, with their chapter + subject
  const { data: documents } = await supabase
    .from("documents")
    .select("id, title, type, is_premium, file_path, chapters(title, year, subjects(name))")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border-2 border-[#0b0f1e] bg-white p-6 shadow-[4px_4px_0_#0b0f1e]">
        <h2 className="font-title text-xl font-bold">➕ Ajouter un document</h2>
        <UploadForm chapters={options} />
      </section>

      <section className="rounded-2xl border-2 border-[#0b0f1e] bg-white p-6">

      <h2 className="font-title text-xl font-bold">📄 Documents ({documents?.length ?? 0})</h2>
      <table className="mt-4 w-full text-sm">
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
            <tr key={d.id} className="border-b hover:bg-[#f4f8ff]">
              <td className="py-2">
                <a href={`/doc/${d.id}`} target="_blank" className="font-medium text-[#5b8def] hover:underline">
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
                  <button className={`rounded-full px-3 py-1 text-xs font-bold ${d.is_premium ? "bg-[#ffd1dc]" : "bg-[#ccf5d3]"}`}>{d.is_premium ? "🔒 Premium" : "🆓 Gratuit"}</button>
                </form>
              </td>
              <td>
                <form action={deleteDocument}>
                  <input type="hidden" name="id" value={d.id} />
                  <input type="hidden" name="file_path" value={d.file_path} />
                  <button className="rounded-full px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">🗑 Supprimer</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </section>
    </div>
  );
}
