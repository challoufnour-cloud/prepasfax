// File: app/admin/page.tsx   (overview with stats)
import { Suspense } from "react";
import NextLink from "next/link";
import { requireAdmin } from "@/lib/admin";

export default function AdminHome() {
  return (
    <Suspense fallback={<p className="text-gray-400">Chargement…</p>}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const supabase = await requireAdmin();
  const today = new Date().toISOString().slice(0, 10);

  // counts (head: true = only the number, no rows)
  const [students, activeSubs, docs, premiumDocs, chapters] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("subscriptions").select("*", { count: "exact", head: true }).gte("ends_at", today),
    supabase.from("documents").select("*", { count: "exact", head: true }),
    supabase.from("documents").select("*", { count: "exact", head: true }).eq("is_premium", true),
    supabase.from("chapters").select("*", { count: "exact", head: true }),
  ]);

  // students per section
  const { data: allStudents } = await supabase
    .from("profiles")
    .select("section_code")
    .eq("role", "student");
  const perSection: Record<string, number> = { MP: 0, PC: 0, PT: 0, BG: 0, "—": 0 };
  (allStudents ?? []).forEach((p) => {
    const k = p.section_code ?? "—";
    perSection[k] = (perSection[k] ?? 0) + 1;
  });
  const maxSection = Math.max(1, ...Object.values(perSection));

  // latest signups + latest documents
  const { data: latest } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, email, section_code, year")
    .eq("role", "student")
    .order("created_at", { ascending: false })
    .limit(5);
  const { data: latestDocs } = await supabase
    .from("documents")
    .select("id, title, type, is_premium, created_at, chapters(title, subjects(name))")
    .order("created_at", { ascending: false })
    .limit(5);

  const stats = [
    { n: students.count ?? 0, label: "Élèves inscrits", icon: "👩‍🎓", bg: "bg-[#c9e8ff]" },
    { n: activeSubs.count ?? 0, label: "Abonnés actifs", icon: "⭐", bg: "bg-[#fff3a3]" },
    { n: docs.count ?? 0, label: `Documents (${premiumDocs.count ?? 0} premium)`, icon: "📄", bg: "bg-[#ccf5d3]" },
    { n: chapters.count ?? 0, label: "Chapitres", icon: "🧩", bg: "bg-[#ffd1dc]" },
  ];

  return (
    <div className="space-y-8">
      {/* stat cards */}
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl border-2 border-[#0b0f1e] p-5 shadow-[4px_4px_0_#0b0f1e] ${s.bg}`}>
            <span className="text-2xl">{s.icon}</span>
            <p className="mt-3 font-title text-4xl font-bold">{s.n}</p>
            <p className="text-sm text-gray-700">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* students per section */}
        <section className="rounded-2xl border-2 border-[#0b0f1e] bg-white p-6">
          <h2 className="font-title text-xl font-bold">Élèves par section</h2>
          <div className="mt-5 space-y-3">
            {Object.entries(perSection).map(([k, v]) => (
              <div key={k} className="flex items-center gap-3">
                <span className="w-10 font-title font-bold">{k}</span>
                <div className="h-6 flex-1 rounded-full bg-gray-100">
                  <div
                    className="flex h-6 items-center justify-end rounded-full bg-[#b9d4ff] pr-2 text-xs font-bold"
                    style={{ width: `${Math.max(8, (v / maxSection) * 100)}%` }}
                  >
                    {v}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-400">« — » = profil pas encore complété</p>
        </section>

        {/* latest signups */}
        <section className="rounded-2xl border-2 border-[#0b0f1e] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-xl font-bold">Derniers inscrits</h2>
            <NextLink href="/admin/eleves" className="text-sm font-semibold text-[#5b8def] hover:underline">
              Tous les élèves →
            </NextLink>
          </div>
          <ul className="mt-4 divide-y divide-gray-100">
            {(latest ?? []).map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e3eeff] text-sm font-bold">
                  {((p.first_name?.[0] ?? "") + (p.last_name?.[0] ?? "")).toUpperCase() || "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {[p.first_name, p.last_name].filter(Boolean).join(" ") || "Sans nom"}
                  </p>
                  <p className="truncate text-xs text-gray-500">{p.email}</p>
                </div>
                <span className="text-xs font-semibold text-gray-500">
                  {p.section_code ? `${p.section_code} ${p.year ?? ""}` : "—"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* latest documents */}
      <section className="rounded-2xl border-2 border-[#0b0f1e] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-xl font-bold">Derniers documents</h2>
          <NextLink href="/admin/documents" className="text-sm font-semibold text-[#5b8def] hover:underline">
            Ajouter / gérer →
          </NextLink>
        </div>
        <ul className="mt-4 divide-y divide-gray-100">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {(latestDocs ?? []).map((d: any) => (
            <li key={d.id} className="flex items-center gap-3 py-2.5 text-sm">
              <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-bold uppercase">{d.type}</span>
              <span className="flex-1 truncate font-medium">{d.title}</span>
              <span className="hidden truncate text-gray-500 sm:inline">
                {d.chapters?.subjects?.name} · {d.chapters?.title}
              </span>
              <span>{d.is_premium ? "🔒" : "🆓"}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
