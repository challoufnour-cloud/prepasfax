// File: app/espace/profil/page.tsx
import { Suspense } from "react";
import NextLink from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { updateProfile } from "./actions";

const field =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#1240e0] focus:ring-4 focus:ring-[#1240e0]/15";

export default function ProfilPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-10 text-gray-400">Chargement…</p>}>
      <ProfilForm searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfilForm({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  await connection();
  const { erreur } = await searchParams;
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: p } = await supabase
    .from("profiles")
    .select("first_name, last_name, phone, section_code, year")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-[calc(100vh-4rem)] dash-bg px-4 py-10">
      <div className="mx-auto max-w-xl">
        <NextLink href="/espace" className="text-sm text-gray-500 hover:text-[#1240e0]">
          ← Mon espace
        </NextLink>
        <h1 className="mt-3 font-title text-4xl font-bold">Mon profil ✍️</h1>

        <form action={updateProfile} className="mt-6 flex flex-col gap-4 rounded-[2rem] bg-white p-8 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-gray-700">
              Prénom
              <input name="first_name" required defaultValue={p?.first_name ?? ""} className={field} />
            </label>
            <label className="text-sm font-semibold text-gray-700">
              Nom
              <input name="last_name" required defaultValue={p?.last_name ?? ""} className={field} />
            </label>
          </div>
          <label className="text-sm font-semibold text-gray-700">
            Téléphone (8 chiffres)
            <input name="phone" type="tel" required defaultValue={p?.phone ?? ""} placeholder="20 123 456" className={field} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-gray-700">
              Section
              <select name="section_code" required defaultValue={p?.section_code ?? ""} className={field}>
                <option value="" disabled>Choisir…</option>
                <option value="MP">MP</option>
                <option value="PC">PC</option>
                <option value="PT">PT</option>
                <option value="BG">BG</option>
              </select>
            </label>
            <label className="text-sm font-semibold text-gray-700">
              Année
              <select name="year" required defaultValue={p?.year ? String(p.year) : ""} className={field}>
                <option value="" disabled>Choisir…</option>
                <option value="1">1ère année</option>
                <option value="2">2ème année</option>
              </select>
            </label>
          </div>

          {erreur && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">
              ⚠️ Vérifie ton téléphone (8 chiffres), ta section et ton année.
            </p>
          )}

          <button className="mt-2 rounded-full bg-gradient-to-r from-[#1240e0] to-[#8b5cf6] py-3.5 font-semibold text-white shadow-lg transition hover:scale-[1.02]">
            Enregistrer
          </button>
        </form>
      </div>
    </div>
  );
}
