// File: app/abonnement/payer/page.tsx   (v2: D17 only)
import { Suspense } from "react";
import NextLink from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { getPlan, PAYMENT_INFO } from "@/lib/plans";
import PayForm from "@/components/pay-form";

export default function PayerPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  return (
    <div className="paper min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <Suspense fallback={<p className="text-gray-400">Chargement…</p>}>
          <Payer searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Payer({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  await connection();
  const { plan: planId } = await searchParams;
  const plan = getPlan(planId);
  if (!plan) redirect("/abonnement");

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("section_code, year").eq("id", user.id).single();
  const { data: pending } = await supabase
    .from("payment_requests")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "pending")
    .limit(1);

  const card = "rounded-3xl border-2 border-[#0b0f1e] bg-white p-7 shadow-[6px_6px_0_#0b0f1e]";

  return (
    <>
      <NextLink href="/abonnement" className="font-hand text-xl text-[#5b8def] hover:underline">
        ← changer d&apos;offre
      </NextLink>
      <h1 className="mt-2 font-title text-4xl font-bold">
        Abonnement <span className="highlight">{plan.name}</span>
      </h1>
      <p className="mt-2 text-gray-600">
        {plan.price} DT {plan.per} · {profile?.section_code ?? "?"} · {profile?.year === 2 ? "2ème" : "1ère"} année
      </p>

      {!profile?.section_code ? (
        <div className="mt-8 rounded-3xl border-2 border-dashed border-[#0b0f1e] bg-[#fff3a3] p-6">
          Complète d&apos;abord ton profil (section et année) :{" "}
          <NextLink href="/espace/profil" className="font-semibold underline">mon profil</NextLink>
        </div>
      ) : pending && pending.length > 0 ? (
        <div className="mt-8 rounded-3xl border-2 border-[#0b0f1e] bg-[#fff3a3] p-6">
          <p className="text-2xl">⏳</p>
          <p className="mt-1 font-semibold">Tu as déjà une demande en attente.</p>
          <p className="text-sm text-gray-600">On la vérifie au plus vite (moins de 24 h).</p>
          <NextLink href="/espace" className="brutal mt-4 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold">
            Retour à mon espace
          </NextLink>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {/* how to pay */}
          <div className={`${card} bg-[#fdfcf7]`}>
            <h2 className="font-title text-xl font-bold">💸 Paie {plan.price} DT par D17</h2>
            <ol className="mt-5 space-y-4 text-sm">
              <li className="rounded-2xl bg-[#e3eeff] p-4">
                <p className="font-semibold">1. Ouvre ton application 📱 D17</p>
              </li>
              <li className="rounded-2xl bg-[#e3eeff] p-4">
                <p className="font-semibold">2. Envoie <b>{plan.price} DT</b> au numéro</p>
                <p className="mt-1 font-title text-2xl font-bold tracking-wider">{PAYMENT_INFO.d17}</p>
                <p className="text-xs text-gray-600">au nom de {PAYMENT_INFO.d17Name}</p>
              </li>
              <li className="rounded-2xl bg-[#e3eeff] p-4">
                <p className="font-semibold">3. Fais une capture d&apos;écran de la confirmation 📸</p>
              </li>
            </ol>
            <p className="mt-5 font-hand text-xl text-gray-600">puis envoie la capture à droite 👉</p>
          </div>

          {/* send receipt */}
          <div className={card}>
            <h2 className="font-title text-xl font-bold">🧾 Envoie ta capture</h2>
            <div className="mt-5">
              <PayForm
                userId={user.id}
                plan={plan.id}
                amount={plan.price}
                section={profile.section_code}
                year={profile.year ?? 1}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
