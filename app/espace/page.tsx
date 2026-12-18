// File: app/espace/page.tsx   (v3: light "bento" dashboard)
import { Suspense } from "react";
import NextLink from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";

// ⚠️ Change this to the real date of the concours nationaux
const CONCOURS_DATE = "2027-06-07";
const SCHOOL_START = "2026-09-15";

// Pastel look for each subject
const subjectLook: Record<string, { icon: string; bg: string; bar: string }> = {
  maths: { icon: "📐", bg: "bg-blue-50", bar: "bg-blue-500" },
  phys: { icon: "⚛️", bg: "bg-violet-50", bar: "bg-violet-500" },
  chim: { icon: "🧪", bg: "bg-emerald-50", bar: "bg-emerald-500" },
  info: { icon: "💻", bg: "bg-sky-50", bar: "bg-sky-500" },
  sti: { icon: "⚙️", bg: "bg-slate-100", bar: "bg-slate-500" },
  techno: { icon: "🛠️", bg: "bg-amber-50", bar: "bg-amber-500" },
  fr: { icon: "📖", bg: "bg-rose-50", bar: "bg-rose-500" },
  en: { icon: "💬", bg: "bg-orange-50", bar: "bg-orange-500" },
  bio: { icon: "🧬", bg: "bg-green-50", bar: "bg-green-500" },
  geo: { icon: "🌋", bg: "bg-red-50", bar: "bg-red-500" },
};

const typeStyles: Record<string, string> = {
  cours: "bg-blue-100 text-blue-700",
  td: "bg-green-100 text-green-700",
  ds: "bg-orange-100 text-orange-700",
  concours: "bg-purple-100 text-purple-700",
};

const quotes = [
  "Un chapitre par jour, et les concours deviennent une formalité.",
  "La régularité bat le talent quand le talent ne travaille pas.",
  "Chaque exercice résolu est un point gagné au concours.",
  "Petit à petit, l'oiseau fait son nid… et l'élève sa prépa.",
];

type Doc = { id: number; title: string; type: string; is_premium: boolean; created_at: string };
type Chapter = { id: number; title: string; subject_code: string; documents: Doc[] };

export default function EspacePage() {
  return (
    <Suspense fallback={<p className="p-10 text-gray-400">Chargement…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await connection();
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // ---------- data ----------
  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name, phone, section_code, year, role")
    .eq("id", user.id)
    .single();

  const todayIso = new Date().toISOString().slice(0, 10);
  const { data: subs } = await supabase
    .from("subscriptions")
    .select("section_code, year, ends_at")
    .eq("user_id", user.id)
    .gte("ends_at", todayIso)
    .order("ends_at", { ascending: false });
  const activeSub = subs?.[0];

  const section = (profile?.section_code as string | null) ?? null;
  const year = (profile?.year as number | null) ?? 1;
  const profileComplete = Boolean(profile?.first_name && profile?.phone && section);

  let subjects: { code: string; name: string }[] = [];
  let chapters: Chapter[] = [];
  if (section) {
    const { data } = await supabase
      .from("subject_sections")
      .select("subjects(code, name)")
      .eq("section_code", section);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    subjects = (data ?? []).map((r: any) => r.subjects);

    const { data: ch } = await supabase
      .from("chapters")
      .select("id, title, subject_code, documents(id, title, type, is_premium, created_at)")
      .in("subject_code", subjects.map((s) => s.code))
      .eq("year", year);
    chapters = (ch ?? []) as Chapter[];
  }

  // ---------- numbers ----------
  const allDocs = chapters.flatMap((c) =>
    c.documents.map((d) => ({ ...d, chapter: c.title, subject: c.subject_code }))
  );
  const recentDocs = [...allDocs].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 4);
  const freeDocs = allDocs.filter((d) => !d.is_premium).length;

  const now = Date.now();
  const end = new Date(CONCOURS_DATE).getTime();
  const start = new Date(SCHOOL_START).getTime();
  const daysLeft = Math.max(0, Math.ceil((end - now) / 86_400_000));
  const yearPct = Math.min(100, Math.max(0, Math.round(((now - start) / (end - start)) * 100)));

  const firstName = profile?.first_name || user.email?.split("@")[0];
  const initials =
    ((profile?.first_name?.[0] ?? "") + (profile?.last_name?.[0] ?? "")).toUpperCase() ||
    (user.email?.[0] ?? "?").toUpperCase();
  const dateText = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const quote = quotes[new Date().getDate() % quotes.length];

  return (
    <div className="min-h-[calc(100vh-4rem)] dash-bg">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* ===== top line ===== */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1240e0] to-[#8b5cf6] font-title text-lg font-bold text-white">
              {initials}
            </span>
            <div>
              <p className="text-sm capitalize text-gray-500">{dateText}</p>
              <p className="font-semibold">
                {section ? `${section} · ${year === 2 ? "2ème" : "1ère"} année` : "Élève"}
                {activeSub && <span className="ml-2 text-orange-500">⭐ Premium</span>}
              </p>
            </div>
          </div>
          {profile?.role === "admin" && (
            <NextLink href="/admin" className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm hover:shadow">
              🛠️ Administration
            </NextLink>
          )}
        </div>

        {/* ===== incomplete profile banner ===== */}
        {!profileComplete && (
          <NextLink
            href="/espace/profil"
            className="mt-6 flex items-center gap-4 rounded-3xl border-2 border-dashed border-amber-300 bg-amber-50 p-5 transition hover:bg-amber-100"
          >
            <span className="text-3xl">✍️</span>
            <div className="flex-1">
              <p className="font-semibold">Complète ton profil</p>
              <p className="text-sm text-gray-600">Ajoute ton nom, ton téléphone et ta section pour voir tes matières.</p>
            </div>
            <span className="font-semibold text-amber-700">Compléter →</span>
          </NextLink>
        )}

        {/* ===== BENTO GRID ===== */}
        <div className="mt-6 grid auto-rows-[minmax(0,auto)] gap-5 md:grid-cols-12">
          {/* 1. welcome card */}
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1240e0] via-[#8b5cf6] to-[#ff6f59] p-8 text-white md:col-span-8">
            <span className="pointer-events-none absolute -right-6 -top-10 select-none font-title text-[11rem] font-bold leading-none text-white/10">
              ∑
            </span>
            <span className="pointer-events-none absolute -bottom-16 right-32 h-48 w-48 rounded-full bg-white/10" />
            <p className="relative text-white/80">Bonjour 👋</p>
            <h1 className="relative mt-1 font-title text-4xl font-bold sm:text-5xl">{firstName}</h1>
            <p className="relative mt-4 max-w-md text-lg text-white/90">« {quote} »</p>
            {section && (
              <NextLink
                href={`/${section.toLowerCase()}`}
                className="relative mt-6 inline-block rounded-full bg-white px-6 py-3 font-semibold text-[#1240e0] shadow-lg transition hover:scale-105"
              >
                Continuer à réviser →
              </NextLink>
            )}
          </div>

          {/* 2. countdown */}
          <div className="flex flex-col items-center justify-center rounded-[2rem] bg-white p-6 text-center shadow-sm md:col-span-4">
            <div
              className="flex h-36 w-36 items-center justify-center rounded-full"
              style={{ background: `conic-gradient(#ff6f59 ${yearPct * 3.6}deg, #f1f2f6 0deg)` }}
            >
              <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                <span className="font-title text-4xl font-bold">J-{daysLeft}</span>
              </div>
            </div>
            <p className="mt-4 font-semibold">avant les concours 🎯</p>
            <p className="text-sm text-gray-500">{yearPct}% de l&apos;année écoulée</p>
          </div>

          {/* 3. stat tiles */}
          {[
            { icon: "📚", n: subjects.length, label: "Matières", cls: "bg-blue-100 text-blue-700" },
            { icon: "🧩", n: chapters.length, label: "Chapitres", cls: "bg-violet-100 text-violet-700" },
            { icon: "📄", n: allDocs.length, label: "Documents", cls: "bg-emerald-100 text-emerald-700" },
            { icon: "🎁", n: freeDocs, label: "Gratuits", cls: "bg-amber-100 text-amber-700" },
          ].map((s) => (
            <div key={s.label} className={`rounded-[2rem] p-6 md:col-span-3 ${s.cls}`}>
              <div className="flex items-center justify-between">
                <span className="text-2xl">{s.icon}</span>
                <span className="text-sm font-semibold opacity-70">{s.label}</span>
              </div>
              <p className="mt-4 font-title text-5xl font-bold">{s.n}</p>
            </div>
          ))}

          {/* 4. subjects */}
          <section id="matieres" className="rounded-[2rem] bg-white p-6 shadow-sm md:col-span-8">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-2xl font-bold">Mes matières</h2>
              {section && (
                <NextLink href={`/${section.toLowerCase()}`} className="text-sm font-semibold text-[#1240e0] hover:underline">
                  Tout voir
                </NextLink>
              )}
            </div>
            {!section ? (
              <p className="mt-4 text-gray-500">Complète ton profil pour voir tes matières.</p>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {subjects.map((s) => {
                  const look = subjectLook[s.code] ?? { icon: "📘", bg: "bg-gray-50", bar: "bg-gray-500" };
                  const mine = chapters.filter((c) => c.subject_code === s.code);
                  const ready = mine.filter((c) => c.documents.length > 0).length;
                  const pct = mine.length ? Math.round((ready / mine.length) * 100) : 0;
                  return (
                    <NextLink
                      key={s.code}
                      href={`/${section.toLowerCase()}/${year}/${s.code}`}
                      className={`group rounded-2xl p-4 transition hover:-translate-y-1 hover:shadow-md ${look.bg}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl transition group-hover:scale-125">{look.icon}</span>
                        <span className="flex-1 font-semibold">{s.name}</span>
                        <span className="text-xs text-gray-500">{ready}/{mine.length}</span>
                      </div>
                      <div className="mt-3 h-1.5 rounded-full bg-white">
                        <div className={`h-1.5 rounded-full ${look.bar}`} style={{ width: `${Math.max(pct, 4)}%` }} />
                      </div>
                    </NextLink>
                  );
                })}
              </div>
            )}
          </section>

          {/* 5. right column: premium + profile */}
          <div className="flex flex-col gap-5 md:col-span-4">
            <div className={`rounded-[2rem] p-6 ${activeSub ? "bg-emerald-50" : "bg-gradient-to-br from-amber-100 to-orange-100"}`}>
              {activeSub ? (
                <>
                  <p className="text-3xl">⭐</p>
                  <p className="mt-2 font-title text-xl font-bold">Premium actif</p>
                  <p className="text-sm text-gray-600">
                    Jusqu&apos;au {new Date(activeSub.ends_at).toLocaleDateString("fr-FR")}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-3xl">🚀</p>
                  <p className="mt-2 font-title text-xl font-bold">Passe Premium</p>
                  <p className="text-sm text-gray-600">Tous les cours, TD corrigés et sujets de concours.</p>
                  <NextLink
                    href="/abonnement"
                    className="mt-4 inline-block rounded-full bg-[#0b0f1e] px-5 py-2.5 text-sm font-semibold text-white transition hover:scale-105"
                  >
                    Voir les offres
                  </NextLink>
                </>
              )}
            </div>

            <div id="profil" className="rounded-[2rem] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-xl font-bold">Mon profil</h2>
                <NextLink href="/espace/profil" className="text-sm font-semibold text-[#1240e0] hover:underline">
                  Modifier
                </NextLink>
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                {[
                  ["Nom", [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || "—"],
                  ["Email", user.email ?? "—"],
                  ["Téléphone", profile?.phone ? `+216 ${profile.phone}` : "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3">
                    <dt className="text-gray-500">{k}</dt>
                    <dd className="truncate font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* 6. recent documents */}
          <section className="rounded-[2rem] bg-white p-6 shadow-sm md:col-span-12">
            <h2 className="font-title text-2xl font-bold">🆕 Nouveautés</h2>
            {recentDocs.length === 0 ? (
              <p className="mt-4 text-gray-500">Aucun document pour l&apos;instant. Reviens bientôt !</p>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {recentDocs.map((d) => (
                  <a
                    key={d.id}
                    href={`/doc/${d.id}`}
                    target="_blank"
                    className="group rounded-2xl border border-gray-100 p-4 transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{subjectLook[d.subject]?.icon ?? "📘"}</span>
                      <span className={`rounded-lg px-2 py-0.5 text-xs font-bold uppercase ${typeStyles[d.type] ?? "bg-gray-100"}`}>
                        {d.type}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 font-semibold group-hover:text-[#1240e0]">{d.title}</p>
                    <p className="mt-1 truncate text-xs text-gray-400">{d.chapter}</p>
                    <p className="mt-3 text-xs font-semibold">
                      {d.is_premium && !activeSub ? "🔒 Premium" : <span className="text-green-600">Ouvrir →</span>}
                    </p>
                  </a>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
