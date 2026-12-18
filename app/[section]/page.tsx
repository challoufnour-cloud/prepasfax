// File: app/[section]/page.tsx
import { Suspense } from "react";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";

const sectionNames: Record<string, string> = {
  mp: "Mathématiques et Physique",
  pc: "Physique et Chimie",
  pt: "Physique et Technologie",
  bg: "Biologie et Géologie",
};

// Icon + color gradient for each subject
const subjectStyle: Record<string, { icon: string; color: string }> = {
  maths: { icon: "📐", color: "from-blue-500 to-indigo-600" },
  phys: { icon: "⚛️", color: "from-violet-500 to-purple-600" },
  chim: { icon: "🧪", color: "from-emerald-400 to-teal-600" },
  info: { icon: "💻", color: "from-sky-400 to-blue-600" },
  sti: { icon: "⚙️", color: "from-slate-500 to-slate-700" },
  techno: { icon: "🛠️", color: "from-amber-400 to-orange-600" },
  fr: { icon: "📖", color: "from-rose-400 to-pink-600" },
  en: { icon: "💬", color: "from-orange-400 to-rose-500" },
  bio: { icon: "🧬", color: "from-green-400 to-emerald-600" },
  geo: { icon: "🌋", color: "from-amber-500 to-red-500" },
};

export function generateStaticParams() {
  return [{ section: "mp" }, { section: "pc" }, { section: "pt" }, { section: "bg" }];
}

async function getSubjects(code: string) {
  "use cache";
  const { data } = await supabase
    .from("subject_sections")
    .select("subjects(code, name)")
    .eq("section_code", code);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((row: any) => row.subjects as { code: string; name: string });
}

export default function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-8 text-gray-400">Chargement…</p>}>
      <SectionContent params={params} />
    </Suspense>
  );
}

async function SectionContent({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!["mp", "pc", "pt", "bg"].includes(section)) notFound();

  const subjects = await getSubjects(section.toUpperCase());

  return (
    <main className="overflow-hidden">
      {/* ===== Title band ===== */}
      <section className="relative isolate overflow-hidden bg-[#f7f9ff]">
        <div className="blob left-[-10%] top-[-30%] h-[400px] w-[400px] bg-[#1240e0]" />
        <div className="blob right-[-5%] top-[-20%] h-[350px] w-[350px] bg-[#ff6f59]" style={{ animationDelay: "-6s" }} />
        <div className="grid-bg absolute inset-0" />

        <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-14">
          <NextLink
            href="/"
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-gray-700 transition hover:scale-105"
          >
            ← Accueil
          </NextLink>
          <h1 className="rise mt-6 font-title text-6xl font-bold tracking-tight sm:text-7xl">
            Section <span className="gradient-text">{section.toUpperCase()}</span>
          </h1>
          <p className="rise mt-3 text-lg text-gray-600" style={{ animationDelay: "0.1s" }}>
            {sectionNames[section]} · {subjects.length} matières
          </p>
        </div>
      </section>

      {/* ===== One block per year ===== */}
      <div className="mx-auto max-w-6xl px-6 py-16">
        {[1, 2].map((year) => (
          <section key={year} className="mb-16">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1240e0] to-[#8b5cf6] font-title text-xl font-bold text-white shadow-lg">
                {year}
              </span>
              <h2 className="font-title text-3xl font-bold">
                {year === 1 ? "1ère année" : "2ème année"}
              </h2>
            </div>

            <div className="isolate mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {subjects.map((s) => {
                const style = subjectStyle[s.code] ?? { icon: "📘", color: "from-blue-500 to-indigo-600" };
                return (
                  <NextLink
                    key={s.code}
                    href={`/${section}/${year}/${s.code}`}
                    className="glow-card group block"
                  >
                    <div className="h-full rounded-3xl border border-gray-200 p-6">
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl shadow-md transition group-hover:rotate-6 group-hover:scale-110 ${style.color}`}
                      >
                        {style.icon}
                      </div>
                      <p className="mt-5 font-title text-lg font-bold leading-tight">{s.name}</p>
                      <p className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1240e0]">
                        Voir les chapitres
                        <span className="transition group-hover:translate-x-1">→</span>
                      </p>
                    </div>
                  </NextLink>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
