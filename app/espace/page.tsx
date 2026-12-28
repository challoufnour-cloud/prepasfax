// File: app/espace/page.tsx   (v5: cahier dashboard + payment request status)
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
  maths: { icon: "📐", bg: "bg-[#e3eeff]", bar: "bg-[#8fb6ff]" },
  phys: { icon: "⚛️", bg: "bg-[#efe8ff]", bar: "bg-[#c3b1ff]" },
  chim: { icon: "🧪", bg: "bg-[#e3f8e8]", bar: "bg-[#9fe0b0]" },
  info: { icon: "💻", bg: "bg-[#e0f4ff]", bar: "bg-[#94d4f5]" },
  sti: { icon: "⚙️", bg: "bg-[#eef1f6]", bar: "bg-[#b8c2d4]" },
  techno: { icon: "🛠️", bg: "bg-[#fff4d6]", bar: "bg-[#ffd97a]" },
  fr: { icon: "📖", bg: "bg-[#ffe8ee]", bar: "bg-[#ffb3c6]" },
  en: { icon: "💬", bg: "bg-[#ffeedd]", bar: "bg-[#ffc89a]" },
  bio: { icon: "🧬", bg: "bg-[#e6f7e0]", bar: "bg-[#a8dc95]" },
  geo: { icon: "🌋", bg: "bg-[#ffe6e0]", bar: "bg-[#ffb4a2]" },
};

const typeStyles: Record<string, string> = {
  cours: "bg-[#c9e8ff]",
  td: "bg-[#ccf5d3]",
  ds: "bg-[#ffe7b8]",
  concours: "bg-[#e4d9ff]",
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

  // latest payment request (to show "en attente" / "refusée")
  const { data: lastReq } = await supabase
    .from("payment_requests")
    .select("status, plan, admin_note, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);
  const request = lastReq?.[0];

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

  const card = "rounded-3xl border-2 border-[#0b0f1e] bg-white shadow-[5px_5px_0_#0b0f1e]";

  return (
    <div className="paper min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* ===== top line ===== */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 -rotate-3 items-center justify-center rounded-2xl border-2 border-[#0b0f1e] bg-[#b9d4ff] font-title text-lg font-bold">
              {initials}
            </span>
            <div>
              <p className="font-hand text-xl capitalize text-[#5b8def]">{dateText}</p>
              <p className="font-semibold">
                {section ? `${section} · ${year === 2 ? "2ème" : "1ère"} année` : "Élève"}
                {activeSub && <span className="ml-2 rounded-full bg-[#fff3a3] px-2 py-0.5 text-sm">⭐ Premium</span>}
              </p>
            </div>
          </div>
          {profile?.role === "admin" && (
            <NextLink href="/admin" className="brutal rounded-full bg-white px-4 py-2 text-sm font-semibold">
              🛠️ Administration
            </NextLink>
          )}
        </div>

        {/* ===== incomplete profile banner ===== */}
        {!profileComplete && (
          <NextLink
            href="/espace/profil"
            className="mt-6 flex items-center gap-4 rounded-3xl border-2 border-dashed border-[#0b0f1e] bg-[#fff3a3] p-5 transition hover:-rotate-1"
          >
            <span className="text-3xl">✍️</span>
            <div className="flex-1">
              <p className="font-semibold">Complète ton profil</p>
              <p className="text-sm text-gray-600">Ajoute ton nom, ton téléphone et ta section pour voir tes matières.</p>
            </div>
            <span className="font-hand text-2xl">Compléter →</span>
          </NextLink>
        )}

        {/* ===== payment request status ===== */}
        {request?.status === "pending" && (
          <div className="mt-6 flex items-center gap-4 rounded-3xl border-2 border-[#0b0f1e] bg-[#fff3a3] p-5 shadow-[4px_4px_0_#0b0f1e]">
            <span className="text-3xl">⏳</span>
            <div>
              <p className="font-semibold">Ta demande d&apos;abonnement est en cours de vérification</p>
              <p className="text-sm text-gray-600">On vérifie ton reçu : ton compte passe Premium en moins de 24 h.</p>
            </div>
          </div>
        )}
        {request?.status === "rejected" && !activeSub && (
          <div className="mt-6 flex items-center gap-4 rounded-3xl border-2 border-[#0b0f1e] bg-[#ffe1ea] p-5">
            <span className="text-3xl">😕</span>
            <div className="flex-1">
              <p className="font-semibold">Ta dernière demande a été refusée</p>
              {request.admin_note && <p className="text-sm text-gray-600">Raison : {request.admin_note}</p>}
            </div>
            <NextLink href="/abonnement" className="brutal rounded-full bg-white px-4 py-2 text-sm font-semibold">
              Réessayer
            </NextLink>
          </div>
        )}

        {/* ===== GRID ===== */}
        <div className="mt-8 grid gap-6 md:grid-cols-12">
          {/* 1. welcome card: a notebook page */}
          <div className={`${card} relative overflow-hidden p-8 pl-14 md:col-span-8`}>
            <span className="tape" />
            {/* red margin line + holes */}
            <span className="pointer-events-none absolute bottom-0 left-10 top-0 w-0.5 bg-[#ffb3b3]" />
            <span className="pointer-events-none absolute left-3 top-10 h-3 w-3 rounded-full border-2 border-[#0b0f1e]/20" />
            <span className="pointer-events-none absolute left-3 top-24 h-3 w-3 rounded-full border-2 border-[#0b0f1e]/20" />
            <span className="pointer-events-none absolute left-3 top-38 h-3 w-3 rounded-full border-2 border-[#0b0f1e]/20" />
            <span className="pointer-events-none absolute -right-4 -top-6 select-none font-title text-[9rem] font-bold leading-none text-[#b9d4ff]/50">
              ∑
            </span>

            <p className="relative font-hand text-2xl text-[#5b8def]">Salut 👋</p>
            <h1 className="relative mt-1 font-title text-4xl font-bold capitalize sm:text-5xl">
              <span className="highlight">{firstName}</span>
            </h1>
            <p className="relative mt-5 max-w-md font-hand text-2xl leading-snug text-gray-700">« {quote} »</p>
            {section && (
              <NextLink
                href={`/${section.toLowerCase()}`}
                className="brutal relative mt-6 inline-block rounded-full bg-[#b9d4ff] px-6 py-3 font-semibold"
              >
                Continuer à réviser →
              </NextLink>
            )}
          </div>

          {/* 2. countdown: a round sticker */}
          <div className={`${card} flex flex-col items-center justify-center p-6 text-center md:col-span-4`}>
            <div
              className="flex h-36 w-36 rotate-[-4deg] items-center justify-center rounded-full border-2 border-[#0b0f1e]"
              style={{ background: `conic-gradient(#ffb3c6 ${yearPct * 3.6}deg, #eef3ff 0deg)` }}
            >
              <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-[#0b0f1e] bg-white">
                <span className="font-title text-4xl font-bold">J-{daysLeft}</span>
              </div>
            </div>
            <p className="mt-4 font-hand text-2xl">avant les concours 🎯</p>
            <p className="text-sm text-gray-500">{yearPct}% de l&apos;année écoulée</p>
          </div>

          {/* 3. stat tiles: post-its */}
          {[
            { icon: "📚", n: subjects.length, label: "Matières", bg: "#c9e0ff", r: -2 },
            { icon: "🧩", n: chapters.length, label: "Chapitres", bg: "#e4d9ff", r: 1.5 },
            { icon: "📄", n: allDocs.length, label: "Documents", bg: "#ccf5d3", r: -1 },
            { icon: "🎁", n: freeDocs, label: "Gratuits", bg: "#fff3a3", r: 2 },
          ].map((s) => (
            <div
              key={s.label}
              className="postit relative p-6 shadow-[4px_6px_0_rgba(11,15,30,0.12)] md:col-span-3"
              style={{ background: s.bg, transform: `rotate(${s.r}deg)` }}
            >
              <span className="tape" />
              <div className="flex items-center justify-between">
                <span className="text-2xl">{s.icon}</span>
                <span className="font-hand text-xl">{s.label}</span>
              </div>
              <p className="mt-3 font-title text-5xl font-bold">{s.n}</p>
            </div>
          ))}

          {/* 4. subjects */}
          <section id="matieres" className={`${card} p-6 md:col-span-8`}>
            <div className="flex items-center justify-between">
              <h2 className="font-title text-2xl font-bold">
                <span className="highlight">Mes matières</span>
              </h2>
              {section && (
                <NextLink href={`/${section.toLowerCase()}`} className="font-hand text-xl text-[#5b8def] hover:underline">
                  tout voir →
                </NextLink>
              )}
            </div>
            {!section ? (
              <p className="mt-4 text-gray-500">Complète ton profil pour voir tes matières.</p>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {subjects.map((s) => {
                  const look = subjectLook[s.code] ?? { icon: "📘", bg: "bg-gray-50", bar: "bg-gray-400" };
                  const mine = chapters.filter((c) => c.subject_code === s.code);
                  const ready = mine.filter((c) => c.documents.length > 0).length;
                  const pct = mine.length ? Math.round((ready / mine.length) * 100) : 0;
                  return (
                    <NextLink
                      key={s.code}
                      href={`/${section.toLowerCase()}/${year}/${s.code}`}
                      className={`group rounded-2xl border-2 border-transparent p-4 transition hover:-translate-y-1 hover:border-[#0b0f1e] hover:shadow-[3px_3px_0_#0b0f1e] ${look.bg}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl transition group-hover:scale-125">{look.icon}</span>
                        <span className="flex-1 font-semibold">{s.name}</span>
                        <span className="font-hand text-lg text-gray-600">{ready}/{mine.length}</span>
                      </div>
                      <div className="mt-3 h-2 rounded-full border border-[#0b0f1e]/20 bg-white">
                        <div className={`h-full rounded-full ${look.bar}`} style={{ width: `${Math.max(pct, 4)}%` }} />
                      </div>
                    </NextLink>
                  );
                })}
              </div>
            )}
          </section>

          {/* 5. right column: premium + profile */}
          <div className="flex flex-col gap-6 md:col-span-4">
            <div className={`${card} p-6 ${activeSub ? "bg-[#ccf5d3]" : "bg-[#ffe1ea]"}`}>
              {activeSub ? (
                <>
                  <p className="text-3xl">⭐</p>
                  <p className="mt-2 font-title text-xl font-bold">Premium actif</p>
                  <p className="font-hand text-xl text-gray-700">
                    jusqu&apos;au {new Date(activeSub.ends_at).toLocaleDateString("fr-FR")}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-3xl">🚀</p>
                  <p className="mt-2 font-title text-xl font-bold">Passe Premium</p>
                  <p className="text-sm text-gray-600">Tous les cours, TD corrigés et sujets de concours.</p>
                  {request?.status === "pending" ? (
                    <p className="mt-4 font-hand text-xl">⏳ demande en cours…</p>
                  ) : (
                    <NextLink
                      href="/abonnement"
                      className="brutal mt-4 inline-block rounded-full bg-[#fff3a3] px-5 py-2.5 text-sm font-semibold"
                    >
                      Voir les offres ✨
                    </NextLink>
                  )}
                </>
              )}
            </div>

            <div id="profil" className={`${card} p-6`}>
              <div className="flex items-center justify-between">
                <h2 className="font-title text-xl font-bold">Mon profil</h2>
                <NextLink href="/espace/profil" className="font-hand text-xl text-[#5b8def] hover:underline">
                  modifier ✏️
                </NextLink>
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                {[
                  ["Nom", [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || "—"],
                  ["Email", user.email ?? "—"],
                  ["Téléphone", profile?.phone ? `+216 ${profile.phone}` : "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b border-dashed border-gray-200 pb-2">
                    <dt className="text-gray-500">{k}</dt>
                    <dd className="truncate font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* 6. recent documents */}
          <section className={`${card} p-6 md:col-span-12`}>
            <h2 className="font-title text-2xl font-bold">
              🆕 <span className="highlight">Nouveautés</span>
            </h2>
            {recentDocs.length === 0 ? (
              <p className="mt-4 font-hand text-2xl text-gray-500">Aucun document pour l&apos;instant… reviens bientôt !</p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {recentDocs.map((d) => (
                  <a
                    key={d.id}
                    href={`/doc/${d.id}`}
                    target="_blank"
                    className="group rounded-2xl border-2 border-[#0b0f1e] bg-[#fdfcf7] p-4 transition hover:-translate-y-1 hover:shadow-[4px_4px_0_#0b0f1e]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{subjectLook[d.subject]?.icon ?? "📘"}</span>
                      <span className={`rounded-lg border border-[#0b0f1e] px-2 py-0.5 text-xs font-bold uppercase ${typeStyles[d.type] ?? "bg-gray-100"}`}>
                        {d.type}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 font-semibold group-hover:text-[#5b8def]">{d.title}</p>
                    <p className="mt-1 truncate text-xs text-gray-400">{d.chapter}</p>
                    <p className="mt-3 text-xs font-semibold">
                      {d.is_premium && !activeSub ? "🔒 Premium" : <span className="text-[#5b8def]">Ouvrir →</span>}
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
