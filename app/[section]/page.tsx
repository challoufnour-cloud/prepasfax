import { Suspense } from "react";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";

const sectionNames: Record<string, string> = {
  mp: "Mathématiques et Physique",
  pc: "Physique et Chimie",
  pt: "Physique et Technologie",
};

// One emoji per subject, just for decoration
const icons: Record<string, string> = {
  maths: "📐",
  phys: "⚛️",
  chim: "🧪",
  info: "💻",
  sti: "⚙️",
  techno: "🛠️",
  fr: "📖",
  en: "🇬🇧",
};

export function generateStaticParams() {
  return [{ section: "mp" }, { section: "pc" }, { section: "pt" }];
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
    <Suspense fallback={<p className="p-8">Chargement…</p>}>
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
  if (!["mp", "pc", "pt"].includes(section)) notFound();

  const subjects = await getSubjects(section.toUpperCase());

  return (
    <main>
      {/* Title band */}
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <NextLink href="/" className="text-sm text-white/70 hover:text-white">
            ← Accueil
          </NextLink>
          <h1 className="mt-3 font-title text-4xl font-bold">
            Section {section.toUpperCase()}
          </h1>
          <p className="mt-2 text-white/80">{sectionNames[section]}</p>
        </div>
      </section>

      {/* One block per year */}
      <div className="mx-auto max-w-5xl px-6 py-12">
        {[1, 2].map((year) => (
          <section key={year} className="mb-12">
            <h2 className="font-title text-2xl font-bold">
              {year === 1 ? "1ère année" : "2ème année"}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {subjects.map((s) => (
                <NextLink
                  key={s.code}
                  href={`/${section}/${year}/${s.code}`}
                  className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-soft text-xl">
                    {icons[s.code] ?? "📘"}
                  </span>
                  <span className="font-semibold">{s.name}</span>
                </NextLink>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
