// File: app/[section]/[year]/[subject]/page.tsx
import { Suspense } from "react";
import NextLink from "next/link";
import { cacheTag } from "next/cache";
import { supabase } from "@/lib/supabase";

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
    .select("id, title, documents(id, title, type, is_premium, file_path)")
    .eq("subject_code", subject)
    .eq("year", year)
    .order("position");

  return { name: subj?.name ?? subject, chapters: chapters ?? [] };
}

// builds the web address of a PDF from its name in the bucket
function pdfUrl(path: string) {
  return supabase.storage.from("documents").getPublicUrl(path).data.publicUrl;
}

type Params = Promise<{ section: string; year: string; subject: string }>;

// 1) the page: NOT async, renders instantly
export default function SubjectPage({ params }: { params: Params }) {
  return (
    <main className="p-10">
      <Suspense fallback={<p className="text-gray-400">Chargement…</p>}>
        <SubjectContent params={params} />
      </Suspense>
    </main>
  );
}

// 2) the content: async, waits for params + database
async function SubjectContent({ params }: { params: Params }) {
  const { section, year, subject } = await params;
  const { name, chapters } = await getData(subject, Number(year));

  return (
    <>
      <NextLink href={`/${section}`} className="text-sm underline">
        ← {section.toUpperCase()}
      </NextLink>
      <h1 className="text-3xl font-bold mt-2">{name}</h1>
      <p className="text-gray-500">
        {section.toUpperCase()} · {year === "1" ? "1ère" : "2ème"} année
      </p>

      <ol className="mt-6 space-y-4 list-decimal list-inside">
        {chapters.map((ch: any) => (
          <li key={ch.id}>
            <span className="font-semibold">{ch.title}</span>
            {ch.documents.length === 0 ? (
              <p className="ml-6 text-sm text-gray-400">Bientôt disponible</p>
            ) : (
              <ul className="ml-6 text-sm">
                {ch.documents.map((d: any) => (
                  <li key={d.id}>
                    <a href={pdfUrl(d.file_path)} target="_blank" className="text-blue-600 underline">
                      [{d.type}] {d.title}
                    </a>{" "}
                    {d.is_premium && "🔒"}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
