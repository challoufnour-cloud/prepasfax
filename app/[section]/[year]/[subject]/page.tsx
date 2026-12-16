// File: app/[section]/[year]/[subject]/page.tsx
import { Suspense } from "react";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { cacheTag } from "next/cache";
import { supabase } from "@/lib/supabase";

type Doc = { id: number; title: string; type: string; is_premium: boolean };
type Chapter = { id: number; title: string; documents: Doc[] };
type Params = Promise<{ section: string; year: string; subject: string }>;

// Colored label for each document type
const typeStyles: Record<string, string> = {
  cours: "bg-blue-100 text-blue-700",
  td: "bg-green-100 text-green-700",
  ds: "bg-orange-100 text-orange-700",
  concours: "bg-purple-100 text-purple-700",
};

// all combinations of year + subject (under each section)
export async function generateStaticParams() {
  const subjects = ["maths", "phys", "chim", "info", "sti", "techno", "fr", "en"];
  return ["1", "2"].flatMap((year) => subjects.map((subject) => ({ year, subject })));
}

async function getData(subject: string, year: number) {
  "use cache";
  cacheTag("documents"); // refreshed when the admin adds a document

  const { data: subj } = await supabase
    .from("subjects").select("name").eq("code", subject).single();

  const { data: chapters } = await supabase
    .from("chapters")
    .select("id, title, documents(id, title, type, is_premium)")
    .eq("subject_code", subject)
    .eq("year", year)
    .order("position");

  return {
    name: subj?.name as string | undefined,
    chapters: (chapters ?? []) as Chapter[],
  };
}

// 1) the page: NOT async, renders instantly
export default function SubjectPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p className="p-8 text-gray-400">Chargement…</p>}>
      <SubjectContent params={params} />
    </Suspense>
  );
}

// 2) the content: async, waits for params + database
async function SubjectContent({ params }: { params: Params }) {
  const { section, year, subject } = await params;
  if (!["mp", "pc", "pt"].includes(section) || !["1", "2"].includes(year)) notFound();

  const { name, chapters } = await getData(subject, Number(year));
  if (!name) notFound();

  return (
    <main>
      {/* Title band */}
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <NextLink href={`/${section}`} className="text-sm text-white/70 hover:text-white">
            ← Section {section.toUpperCase()}
          </NextLink>
          <h1 className="mt-3 font-title text-4xl font-bold">{name}</h1>
          <p className="mt-2 text-white/80">
            {section.toUpperCase()} · {year === "1" ? "1ère année" : "2ème année"}
          </p>
        </div>
      </section>

      {/* One card per chapter */}
      <div className="mx-auto max-w-5xl space-y-6 px-6 py-12">
        {chapters.map((c, i) => (
          <section key={c.id} className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="flex items-center gap-3 font-title text-xl font-bold">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-soft text-sm text-brand">
                {i + 1}
              </span>
              {c.title}
            </h2>

            {c.documents.length === 0 ? (
              <p className="mt-4 text-sm text-gray-400">Bientôt disponible</p>
            ) : (
              <ul className="mt-4 divide-y divide-gray-100">
                {c.documents.map((d) => (
                  <li key={d.id}>
                    <a
                      href={`/doc/${d.id}`}
                      target="_blank"
                      className="flex items-center gap-3 py-3 hover:text-brand"
                    >
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase ${
                          typeStyles[d.type] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {d.type}
                      </span>
                      <span className="flex-1 font-medium">{d.title}</span>
                      {d.is_premium ? (
                        <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                          🔒 Premium
                        </span>
                      ) : (
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                          Gratuit
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
