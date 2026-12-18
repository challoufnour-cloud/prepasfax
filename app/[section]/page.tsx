// File: app/[section]/page.tsx  (v3: cahier pastel)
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

// Icon + pastel color for each subject
const subjectStyle: Record<string, { icon: string; color: string }> = {
  maths: { icon: "📐", color: "bg-[#c9e8ff]" },
  phys: { icon: "⚛️", color: "bg-[#e4d9ff]" },
  chim: { icon: "🧪", color: "bg-[#ccf5d3]" },
  info: { icon: "💻", color: "bg-[#d6f0ff]" },
  sti: { icon: "⚙️", color: "bg-[#e6e9f0]" },
  techno: { icon: "🛠️", color: "bg-[#ffe7b8]" },
  fr: { icon: "📖", color: "bg-[#ffd1dc]" },
  en: { icon: "💬", color: "bg-[#ffdcc9]" },
  bio: { icon: "🧬", color: "bg-[#d4f7c5]" },
  geo: { icon: "🌋", color: "bg-[#ffd6c2]" },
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
      {/* ===== Title on grid paper ===== */}
      <section className="paper relative border-b-2 border-[#0b0f1e]">
        <div className="pointer-events-none absolute bottom-0 left-[6%] top-0 hidden w-0.5 bg-red-300/70 md:block" />
        <div className="relative mx-auto max-w-6xl px-6 pb-14 pt-12">
          <NextLink
            href="/"
            className="brutal inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold"
          >
            ← Accueil
          </NextLink>
          <p className="mt-6 -rotate-2 font-hand text-3xl text-[#5b8def]">Ta section 👇</p>
          <h1 className="rise font-title text-6xl font-bold tracking-tight sm:text-7xl">
            Section <span className="highlight">{section.toUpperCase()}</span>
          </h1>
          <p className="mt-3 text-lg text-gray-600">
            {sectionNames[section]} · {subjects.length} matières
          </p>
        </div>
      </section>

      {/* ===== One block per year ===== */}
      <div className="mx-auto max-w-6xl px-6 py-16">
        {[1, 2].map((year) => (
          <section key={year} className="mb-16">
            <div className="flex items-center gap-4">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#0b0f1e] bg-[#b9d4ff] font-title text-xl font-bold shadow-[3px_3px_0_#0b0f1e]"
                style={{ transform: `rotate(${year === 1 ? -6 : 6}deg)` }}
              >
                {year}
              </span>
              <h2 className="font-title text-3xl font-bold">
                {year === 1 ? "1ère année" : "2ème année"}
              </h2>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {subjects.map((s, i) => {
                const style = subjectStyle[s.code] ?? { icon: "📘", color: "bg-[#c9e8ff]" };
                return (
                  <NextLink
                    key={s.code}
                    href={`/${section}/${year}/${s.code}`}
                    className={`brutal group block rounded-2xl p-6 ${style.color}`}
                    style={{ rotate: `${(i % 3) - 1}deg` }}
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-[#0b0f1e] bg-white text-2xl transition group-hover:rotate-6 group-hover:scale-110">
                      {style.icon}
                    </span>
                    <p className="mt-5 font-title text-lg font-bold leading-tight">{s.name}</p>
                    <p className="mt-3 font-hand text-xl text-gray-700 group-hover:underline">
                      voir les chapitres →
                    </p>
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
