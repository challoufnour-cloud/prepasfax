// File: app/admin/chapitres/page.tsx   (add / rename / reorder / delete chapters)
import { Suspense } from "react";
import NextLink from "next/link";
import { requireAdmin } from "@/lib/admin";
import { addChapter, renameChapter, deleteChapter, moveChapter } from "./actions";

type SP = Promise<{ subject?: string; year?: string }>;

export default function ChapitresPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<p className="text-gray-400">Chargement…</p>}>
      <Chapitres searchParams={searchParams} />
    </Suspense>
  );
}

async function Chapitres({ searchParams }: { searchParams: SP }) {
  const supabase = await requireAdmin();
  const sp = await searchParams;
  const subject = sp.subject ?? "maths";
  const year = sp.year === "2" ? 2 : 1;

  const { data: subjects } = await supabase.from("subjects").select("code, name").order("name");
  const { data: chapters } = await supabase
    .from("chapters")
    .select("id, title, position, documents(id)")
    .eq("subject_code", subject)
    .eq("year", year)
    .order("position");

  const subjectName = subjects?.find((s) => s.code === subject)?.name ?? subject;
  const link = (s: string, y: number) => `/admin/chapitres?subject=${s}&year=${y}`;
  const list = chapters ?? [];

  return (
    <div className="space-y-6">
      {/* subject + year pickers */}
      <div className="rounded-2xl border-2 border-[#0b0f1e] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {(subjects ?? []).map((s) => (
            <NextLink
              key={s.code}
              href={link(s.code, year)}
              className={`rounded-full border-2 px-3 py-1.5 text-sm font-semibold ${
                s.code === subject ? "border-[#0b0f1e] bg-[#b9d4ff]" : "border-gray-200 hover:border-[#0b0f1e]"
              }`}
            >
              {s.name}
            </NextLink>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          {[1, 2].map((y) => (
            <NextLink
              key={y}
              href={link(subject, y)}
              className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold ${
                y === year ? "border-[#0b0f1e] bg-[#fff3a3]" : "border-gray-200 hover:border-[#0b0f1e]"
              }`}
            >
              {y === 1 ? "1ère année" : "2ème année"}
            </NextLink>
          ))}
        </div>
      </div>

      {/* chapter list */}
      <section className="rounded-2xl border-2 border-[#0b0f1e] bg-white p-6">
        <h2 className="font-title text-xl font-bold">
          🧩 {subjectName} · {year === 1 ? "1ère" : "2ème"} année ({list.length} chapitres)
        </h2>

        <ul className="mt-4 space-y-2">
          {list.map((c, i) => {
            const nbDocs = c.documents?.length ?? 0;
            return (
              <li key={c.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-[#f4f8ff] p-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0b0f1e] bg-white text-sm font-bold">
                  {i + 1}
                </span>

                {/* rename: edit the text then click 💾 */}
                <form action={renameChapter} className="flex min-w-0 flex-1 gap-2">
                  <input type="hidden" name="id" value={c.id} />
                  <input
                    name="title"
                    defaultValue={c.title}
                    className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1.5 font-medium outline-none hover:border-gray-200 focus:border-[#5b8def] focus:bg-white"
                  />
                  <button title="Enregistrer le titre" className="rounded-lg px-2 hover:bg-white">💾</button>
                </form>

                <span className="text-xs text-gray-500">{nbDocs} doc{nbDocs > 1 ? "s" : ""}</span>

                {/* move up / down */}
                <form action={moveChapter}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="dir" value="-1" />
                  <button disabled={i === 0} title="Monter" className="rounded-lg px-2 py-1 hover:bg-white disabled:opacity-30">⬆️</button>
                </form>
                <form action={moveChapter}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="dir" value="1" />
                  <button disabled={i === list.length - 1} title="Descendre" className="rounded-lg px-2 py-1 hover:bg-white disabled:opacity-30">⬇️</button>
                </form>

                {/* delete (only when empty) */}
                <form action={deleteChapter}>
                  <input type="hidden" name="id" value={c.id} />
                  <button
                    disabled={nbDocs > 0}
                    title={nbDocs > 0 ? "Supprime d'abord ses documents" : "Supprimer"}
                    className="rounded-lg px-2 py-1 hover:bg-red-50 disabled:opacity-30"
                  >
                    🗑
                  </button>
                </form>
              </li>
            );
          })}
        </ul>

        {/* add a chapter */}
        <form action={addChapter} className="mt-6 flex flex-wrap gap-2 border-t-2 border-dashed border-gray-200 pt-5">
          <input type="hidden" name="subject_code" value={subject} />
          <input type="hidden" name="year" value={year} />
          <input
            name="title"
            required
            placeholder="Titre du nouveau chapitre…"
            className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-[#5b8def] focus:ring-4 focus:ring-[#b9d4ff]/60"
          />
          <button className="brutal rounded-xl bg-[#ccf5d3] px-5 py-2.5 font-semibold">➕ Ajouter</button>
        </form>
        <p className="mt-3 text-xs text-gray-400">
          Astuce : clique sur un titre pour le modifier, puis 💾. Un chapitre qui contient des documents ne peut pas être supprimé.
        </p>
      </section>
    </div>
  );
}
