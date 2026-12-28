// File: app/admin/abonnements/page.tsx   (v2: payment requests + subscriptions, cahier style)
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { getPlan } from "@/lib/plans";
import { addSubscription, deleteSubscription, approveRequest, rejectRequest } from "./actions";

type Person = { id: string; email: string | null; first_name: string | null; last_name: string | null; phone: string | null; role: string };

export default function AbonnementsAdminPage() {
  return (
    <Suspense fallback={<p className="mt-6 text-gray-400">Chargement…</p>}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const supabase = await requireAdmin();

  const [{ data: profiles }, { data: requests }, { data: subs }] = await Promise.all([
    supabase.from("profiles").select("id, email, first_name, last_name, phone, role").order("first_name"),
    supabase
      .from("payment_requests")
      .select("id, user_id, section_code, year, plan, method, amount, receipt_path, status, admin_note, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("subscriptions").select("id, user_id, section_code, year, ends_at").order("ends_at", { ascending: false }),
  ]);

  const people = new Map<string, Person>();
  (profiles ?? []).forEach((p) => people.set(p.id, p as Person));
  const nameOf = (id: string) => {
    const p = people.get(id);
    const n = [p?.first_name, p?.last_name].filter(Boolean).join(" ");
    return n || p?.email || "?";
  };

  const pending = (requests ?? []).filter((r) => r.status === "pending");
  const done = (requests ?? []).filter((r) => r.status !== "pending").slice(0, 10);

  // links to see the receipts (valid 10 minutes)
  const receiptUrl = new Map<string, string>();
  if (pending.length) {
    const { data: signed } = await supabase.storage
      .from("receipts")
      .createSignedUrls(pending.map((r) => r.receipt_path), 600);
    (signed ?? []).forEach((s) => s.path && s.signedUrl && receiptUrl.set(s.path, s.signedUrl));
  }

  const students = (profiles ?? []).filter((p) => p.role === "student");
  const today = new Date().toISOString().slice(0, 10);
  const card = "rounded-3xl border-2 border-[#0b0f1e] bg-white p-6 shadow-[5px_5px_0_#0b0f1e]";
  const field = "rounded-xl border-2 border-gray-200 bg-white px-3 py-2 outline-none focus:border-[#5b8def]";

  return (
    <div className="mt-6 space-y-8">
      {/* ===== 1. pending requests ===== */}
      <section className={card}>
        <h2 className="font-title text-2xl font-bold">
          ⏳ <span className="highlight">Demandes en attente</span>{" "}
          <span className="ml-1 rounded-full bg-[#ffb3c6] px-3 py-0.5 text-base">{pending.length}</span>
        </h2>

        {pending.length === 0 ? (
          <p className="mt-4 font-hand text-2xl text-gray-500">Aucune demande pour l&apos;instant ✨</p>
        ) : (
          <div className="mt-5 space-y-4">
            {pending.map((r) => {
              const p = people.get(r.user_id);
              const plan = getPlan(r.plan);
              return (
                <div key={r.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#fdfcf7] p-4 ring-1 ring-gray-200">
                  <div className="min-w-48 flex-1">
                    <p className="font-semibold">{nameOf(r.user_id)}</p>
                    <p className="text-xs text-gray-500">
                      {p?.email} {p?.phone && `· +216 ${p.phone}`}
                    </p>
                  </div>
                  <div className="text-sm">
                    <span className="rounded-lg border border-[#0b0f1e] px-2 py-0.5 font-semibold" style={{ background: plan?.color }}>
                      {plan?.name ?? r.plan}
                    </span>{" "}
                    <b>{r.amount} DT</b> · {r.method === "d17" ? "📱 D17" : "🏦 Virement"}
                    <p className="mt-1 text-xs text-gray-500">
                      {r.section_code} {r.year === 1 ? "1ère" : "2ème"} · {new Date(r.created_at).toLocaleString("fr-FR")}
                    </p>
                  </div>
                  <a
                    href={receiptUrl.get(r.receipt_path) ?? "#"}
                    target="_blank"
                    className="rounded-xl border-2 border-[#0b0f1e] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#e3eeff]"
                  >
                    🧾 Voir le reçu
                  </a>
                  <form action={approveRequest}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="brutal rounded-xl bg-[#ccf5d3] px-4 py-2 text-sm font-semibold">✅ Valider</button>
                  </form>
                  <form action={rejectRequest} className="flex gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <input name="note" placeholder="Raison (optionnel)" className={`${field} w-40 text-sm`} />
                    <button className="rounded-xl border-2 border-[#0b0f1e] bg-[#ffe1ea] px-3 py-2 text-sm font-semibold">❌ Refuser</button>
                  </form>
                </div>
              );
            })}
          </div>
        )}

        {done.length > 0 && (
          <details className="mt-6">
            <summary className="cursor-pointer text-sm font-semibold text-gray-500">Dernières demandes traitées</summary>
            <ul className="mt-3 space-y-1 text-sm">
              {done.map((r) => (
                <li key={r.id}>
                  {r.status === "approved" ? "✅" : "❌"} {nameOf(r.user_id)} · {getPlan(r.plan)?.name ?? r.plan} · {r.amount} DT
                  {r.admin_note && <span className="text-gray-500"> · « {r.admin_note} »</span>}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {/* ===== 2. manual subscription ===== */}
      <section className={card}>
        <h2 className="font-title text-xl font-bold">➕ Ajouter un abonnement à la main</h2>
        <form action={addSubscription} className="mt-4 flex flex-wrap items-end gap-3">
          <select name="user_id" required className={`${field} min-w-56 flex-1`}>
            <option value="">— Choisir un élève —</option>
            {students.map((p) => (
              <option key={p.id} value={p.id}>
                {nameOf(p.id)} {p.email ? `(${p.email})` : ""}
              </option>
            ))}
          </select>
          <select name="section_code" className={field}>
            <option value="MP">MP</option>
            <option value="PC">PC</option>
            <option value="PT">PT</option>
            <option value="BG">BG</option>
          </select>
          <select name="year" className={field}>
            <option value="1">1ère année</option>
            <option value="2">2ème année</option>
          </select>
          <input type="date" name="ends_at" required defaultValue="2027-06-30" className={field} />
          <button className="brutal rounded-xl bg-[#b9d4ff] px-5 py-2 font-semibold">Ajouter</button>
        </form>
      </section>

      {/* ===== 3. subscriptions ===== */}
      <section className={card}>
        <h2 className="font-title text-xl font-bold">⭐ Abonnements ({subs?.length ?? 0})</h2>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b-2 border-[#0b0f1e] text-left">
              <th className="py-2">Élève</th>
              <th>Section</th>
              <th>Jusqu&apos;au</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(subs ?? []).map((s) => (
              <tr key={s.id} className="border-b border-dashed border-gray-200">
                <td className="py-2 font-semibold">{nameOf(s.user_id)}</td>
                <td>{s.section_code} {s.year === 1 ? "1ère" : "2ème"}</td>
                <td>{new Date(s.ends_at).toLocaleDateString("fr-FR")}</td>
                <td>
                  {s.ends_at >= today ? (
                    <span className="rounded-full bg-[#ccf5d3] px-2 py-0.5 text-xs font-semibold">Actif</span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">Expiré</span>
                  )}
                </td>
                <td className="text-right">
                  <form action={deleteSubscription}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="text-xs text-red-600 hover:underline">Supprimer</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
