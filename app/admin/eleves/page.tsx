// File: app/admin/eleves/page.tsx   (list of students, search + filter)
import { Suspense } from "react";
import NextLink from "next/link";
import { requireAdmin } from "@/lib/admin";

type SP = Promise<{ q?: string; section?: string }>;

export default function ElevesPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<p className="text-gray-400">Chargement…</p>}>
      <ElevesList searchParams={searchParams} />
    </Suspense>
  );
}

async function ElevesList({ searchParams }: { searchParams: SP }) {
  const supabase = await requireAdmin();
  const { q = "", section = "" } = await searchParams;
  const today = new Date().toISOString().slice(0, 10);

  // students (filtered)
  let query = supabase
    .from("profiles")
    .select("id, first_name, last_name, email, phone, section_code, year, created_at")
    .eq("role", "student")
    .order("created_at", { ascending: false });
  if (section) query = query.eq("section_code", section);
  if (q.trim()) {
    const t = q.trim().replace(/[%,()]/g, "");
    query = query.or(`first_name.ilike.%${t}%,last_name.ilike.%${t}%,email.ilike.%${t}%,phone.ilike.%${t}%`);
  }
  const { data: students } = await query;

  // active subscriptions, to show a ⭐ next to subscribers
  const { data: subs } = await supabase
    .from("subscriptions")
    .select("user_id, section_code, year, ends_at")
    .gte("ends_at", today);
  const subByUser = new Map<string, { section_code: string; year: number; ends_at: string }>();
  (subs ?? []).forEach((s) => subByUser.set(s.user_id, s));

  const filters = ["", "MP", "PC", "PT", "BG"];

  return (
    <div className="space-y-6">
      {/* search + filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-[#0b0f1e] bg-white p-4">
        <form className="flex flex-1 gap-2" action="/admin/eleves">
          {section && <input type="hidden" name="section" value={section} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="🔍 Nom, email ou téléphone…"
            className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-[#5b8def] focus:ring-4 focus:ring-[#b9d4ff]/60"
          />
          <button className="brutal rounded-xl bg-[#b9d4ff] px-4 py-2 font-semibold">Chercher</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <NextLink
              key={f || "all"}
              href={`/admin/eleves?${new URLSearchParams({ ...(q ? { q } : {}), ...(f ? { section: f } : {}) })}`}
              className={`rounded-full border-2 px-3 py-1.5 text-sm font-semibold ${
                section === f ? "border-[#0b0f1e] bg-[#fff3a3]" : "border-gray-200 bg-white hover:border-[#0b0f1e]"
              }`}
            >
              {f || "Toutes"}
            </NextLink>
          ))}
        </div>
      </div>

      {/* table */}
      <div className="overflow-x-auto rounded-2xl border-2 border-[#0b0f1e] bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-[#f4f8ff] text-left text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-4 py-3">Élève</th>
              <th className="px-4 py-3">Téléphone</th>
              <th className="px-4 py-3">Section</th>
              <th className="px-4 py-3">Inscrit le</th>
              <th className="px-4 py-3">Abonnement</th>
            </tr>
          </thead>
          <tbody>
            {(students ?? []).length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">Aucun élève trouvé.</td>
              </tr>
            )}
            {(students ?? []).map((s) => {
              const sub = subByUser.get(s.id);
              return (
                <tr key={s.id} className="border-t border-gray-100 hover:bg-[#fdfcf7]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e3eeff] text-xs font-bold">
                        {((s.first_name?.[0] ?? "") + (s.last_name?.[0] ?? "")).toUpperCase() || "?"}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {[s.first_name, s.last_name].filter(Boolean).join(" ") || "Sans nom"}
                        </p>
                        <p className="truncate text-xs text-gray-500">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {s.phone ? (
                      <a href={`tel:+216${s.phone}`} className="hover:underline">+216 {s.phone}</a>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {s.section_code ? `${s.section_code} · ${s.year === 2 ? "2ème" : "1ère"}` : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {s.created_at ? new Date(s.created_at).toLocaleDateString("fr-FR") : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {sub ? (
                      <span className="rounded-full bg-[#fff3a3] px-3 py-1 text-xs font-bold">
                        ⭐ {sub.section_code} {sub.year} · {new Date(sub.ends_at).toLocaleDateString("fr-FR")}
                      </span>
                    ) : (
                      <NextLink href="/admin/abonnements" className="text-xs font-semibold text-[#5b8def] hover:underline">
                        + Ajouter
                      </NextLink>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-gray-500">{students?.length ?? 0} élève(s)</p>
    </div>
  );
}
