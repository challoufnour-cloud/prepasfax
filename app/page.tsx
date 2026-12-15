import NextLink from "next/link";
import { supabase } from "@/lib/supabase";

export default async function Home() {
  "use cache";
  const { data: sections, error } = await supabase.from("sections").select("*");
  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold">Prépa Sfax</h1>
            {error && <pre className="text-red-600">{JSON.stringify(error, null, 2)}</pre>}
      <ul className="mt-4">
        {sections?.map((s) => (
         <li key={s.code}>
          <NextLink href={`/${s.code.toLowerCase()}`} className="text-blue-600 underline">
            {s.code} — {s.name}
          </NextLink>
        </li>
        ))}
      </ul>
    </main>
  );
}