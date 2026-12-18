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
  const subjects = ["maths", "phys", "chim", "info", "sti", "techno", "fr", "en", "bio", "geo"];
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
  if (!["mp", "pc", "pt", "bg"].includes(section) || !["1", "2"].includes(year)) notFound();

  const { name, chapters } = await getData(subject, Number(year));
  if (!name) notFound();

  const docCount = chapters.reduce((n, c) => n + c.documents.length, 0);

  return (
    <main className="overflow-hidden">
      {/* ===== Title band ===== */}
      <section className="relative isolate overflow-hidden bg-[#f7f9ff]">
        <div className="blob left-[-10%] top-[-30%] h-[400px] w-[400px] bg-[#8b5cf6]" />
        <div className="blob right-[-5%] top-[-20%] h-[350px] w-[350px] bg-[#1240e0]" style={{ animationDelay: "-6s" }} />
        <div className="grid-bg absolute inset-0" />

        <div className="relative mx-auto max-w-5xl px-6 pb-14 pt-14">
          <NextLink
            href={`/${section}`}
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-gray-700 transition hover:scale-105"
          >
            ← Section {section.toUpperCase()}
          </NextLink>
          <h1 className="rise mt-6 font-title text-5xl font-bold tracking-tight sm:text-6xl">
            <span className="gradient-text">{name}</span>
          </h1>
          <div className="rise mt-5 flex flex-wrap gap-3 text-sm" style={{ animationDelay: "0.1s" }}>
            <span className="glass rounded-full px-4 py-1.5 font-semibold">
              {section.toUpperCase()} · {year === "1" ? "1ère année" : "2ème année"}
            </span>
            <span className="glass rounded-full px-4 py-1.5">📚 {chapters.length} chapitres</span>
            <span className="glass rounded-full px-4 py-1.5">📄 {docCount} documents</span>
          </div>
        </div>
      </section>

      {/* ===== Chapters timeline ===== */}
      <div className="relative mx-auto max-w-5xl px-6 py-14">
        {/* vertical gradient line */}
        <div className="absolute bottom-14 left-[47px] top-14 hidden w-0.5 bg-gradient-to-b from-[#1240e0] via-[#8b5cf6] to-[#ff6f59] opacity-30 sm:block" />

        <div className="space-y-6">
          {chapters.map((c, i) => (
            <section key={c.id} className="relative flex gap-5">
              <span className="relative z-10 hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1240e0] to-[#8b5cf6] font-title font-bold text-white shadow-lg sm:flex">
                {i + 1}
              </span>

              <div
                className={`flex-1 rounded-3xl border p-6 transition hover:shadow-[0_20px_50px_-20px_rgba(18,64,224,0.35)] ${
                  c.documents.length > 0 ? "border-[#1240e0]/20 bg-white" : "border-gray-100 bg-gray-50/60"
                }`}
              >
                <h2 className="font-title text-xl font-bold">
                  <span className="mr-2 text-[#8b5cf6] sm:hidden">{i + 1}.</span>
                  {c.title}
                </h2>

                {c.documents.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-400">⏳ Bientôt disponible</p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {c.documents.map((d) => (
                      <li key={d.id}>
                        <a
                          href={`/doc/${d.id}`}
                          target="_blank"
                          className="group flex items-center gap-3 rounded-2xl border border-gray-100 bg-[#f7f9ff] px-4 py-3 transition hover:-translate-y-0.5 hover:border-[#1240e0]/40 hover:bg-white hover:shadow-md"
                        >
                          <span
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${
                              typeStyles[d.type] ?? "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {d.type}
                          </span>
                          <span className="flex-1 font-medium group-hover:text-[#1240e0]">{d.title}</span>
                          {d.is_premium ? (
                            <span className="rounded-full bg-gradient-to-r from-orange-400 to-rose-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
                              🔒 Premium
                            </span>
                          ) : (
                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                              Gratuit
                            </span>
                          )}
                          <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#1240e0]">→</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
