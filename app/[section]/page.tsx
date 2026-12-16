import { notFound } from "next/navigation";
import { Suspense } from "react";
import NextLink from "next/link";
import { supabase } from "@/lib/supabase";

// the 3 possible values of [section]
export async function generateStaticParams() {
  return [{ section: "mp" }, { section: "pc" }, { section: "pt" }];
}

// the subjects taught in a section
async function getSubjects(code: string) {
  "use cache";
  const { data } = await supabase
    .from("subject_sections")
    .select("subjects(code, name)")
    .eq("section_code", code);
  return data ?? [];
}

type Params = Promise<{ section: string }>;

// 1) the page: not async, renders instantly
export default function SectionPage({ params }: { params: Params }) {
  return (
    <main className="p-10">
      <Suspense fallback={<p className="text-gray-400">Chargement…</p>}>
        <SectionContent params={params} />
      </Suspense>
    </main>
  );
}

// 2) the content: waits for params + database
async function SectionContent({ params }: { params: Params }) {
  const { section } = await params;
    if (!["mp", "pc", "pt"].includes(section)) notFound();
  const rows = await getSubjects(section.toUpperCase());

  return (
    <>
      <NextLink href="/" className="text-sm underline">← Accueil</NextLink>
      <h1 className="text-3xl font-bold mt-2">{section.toUpperCase()}</h1>

      {[1, 2].map((year) => (
        <div key={year} className="mt-6">
          <h2 className="text-xl font-semibold">{year === 1 ? "1ère" : "2ème"} année</h2>
          <ul className="mt-2">
            {rows.map((r: any) => (
              <li key={r.subjects.code}>
                <NextLink href={`/${section}/${year}/${r.subjects.code}`} className="text-blue-600 underline">
                  {r.subjects.name}
                </NextLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}