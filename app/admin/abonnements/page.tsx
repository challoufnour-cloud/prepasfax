// File: app/admin/abonnements/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import NextLink from "next/link";
import { createServerSupabase } from "@/lib/supabase-server";
import { addSubscription, deleteSubscription } from "./actions";

export default function AbonnementsAdminPage() {
  return (
    <main className="p-10 max-w-3xl">
      <NextLink href="/admin" className="text-sm underline">← Espace admin</NextLink>
      <h1 className="text-3xl font-bold mt-2">Abonnements</h1>
      <Suspense fallback={<p className="mt-4 text-gray-400">Chargement…</p>}>
        <Content />
      </Suspense>
    </main>
  );
}

async function Content() {
  await connection();
  const supabase = await createServerSupabase();

  // admin check (same as the upload page)
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <p className="mt-4">Connecte-toi d'abord.</p>;
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "admin") {
    return <p className="mt-4 text-red-600">Accès réservé aux administrateurs.</p>;
  }

  // all users + all subscriptions
  const { data: profiles } = await supabase
    .from("profiles").select("id, email, role").order("email");
  const { data: subs } = await supabase
    .from("subscriptions")
    .select("id, user_id, section_code, year, ends_at")
    .order("ends_at", { ascending: false });

  const students = (profiles ?? []).filter((p) => p.role === "student");
  const emailOf = (id: string) => profiles?.find((p) => p.id === id)?.email ?? "?";
  const today = new Date().toISOString().slice(0, 10); // "2026-12-16"

  return (
    <>
      {/* 1. add a subscription */}
      <form action={addSubscription} className="mt-6 flex flex-col gap-3 border rounded p-4">
        <h2 className="font-semibold">Ajouter un abonnement</h2>

        <select name="user_id" required className="border rounded p-2">
          <option value="">— Choisir un élève —</option>
          {students.map((p) => (
            <option key={p.id} value={p.id}>{p.email}</option>
          ))}
        </select>

        <div className="flex flex-wrap gap-3">
          <select name="section_code" className="border rounded p-2">
            <option value="MP">MP</option>
            <option value="PC">PC</option>
            <option value="PT">PT</option>
            <option value="BG">BG</option>
          </select>
          <select name="year" className="border rounded p-2">
            <option value="1">1ère année</option>
            <option value="2">2ème année</option>
          </select>
          <label className="flex items-center gap-2">
            Jusqu'au
            <input type="date" name="ends_at" required defaultValue="2027-06-30" className="border rounded p-2" />
          </label>
        </div>

        <button className="bg-blue-600 text-white rounded p-2">Ajouter l'abonnement</button>
      </form>

      {/* 2. list of subscriptions */}
      <h2 className="mt-8 font-semibold">Abonnements existants ({subs?.length ?? 0})</h2>
      <table className="mt-2 w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">Élève</th>
            <th>Section</th>
            <th>Jusqu'au</th>
            <th>Statut</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(subs ?? []).map((s) => (
            <tr key={s.id} className="border-b">
              <td className="py-2">{emailOf(s.user_id)}</td>
              <td>{s.section_code} {s.year === 1 ? "1ère" : "2ème"}</td>
              <td>{s.ends_at}</td>
              <td>
                {s.ends_at >= today
                  ? <span className="text-green-700">Actif</span>
                  : <span className="text-gray-400">Expiré</span>}
              </td>
              <td>
                <form action={deleteSubscription}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="text-red-600 underline">Supprimer</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
