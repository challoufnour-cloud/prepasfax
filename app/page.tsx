// File: app/page.tsx
import NextLink from "next/link";
import { supabase } from "@/lib/supabase";

const sectionInfo: Record<string, { title: string; emoji: string; color: string }> = {
  MP: { title: "Mathématiques et Physique", emoji: "∑", color: "from-blue-500 to-indigo-600" },
  PC: { title: "Physique et Chimie", emoji: "⚗", color: "from-violet-500 to-fuchsia-600" },
  PT: { title: "Physique et Technologie", emoji: "⚙", color: "from-orange-400 to-rose-500" },
  BG: { title: "Biologie et Géologie", emoji: "🧬", color: "from-emerald-400 to-teal-600" },
};

const subjectsBand = [
  "Mathématiques", "Physique", "Chimie", "Informatique",
  "Sciences de l'ingénieur", "Technologie", "Biologie", "Géologie", "Français", "Anglais",
];

// Formulas that float in the background of the hero
const formulas = [
  { text: "∫₀^∞ e⁻ˣ dx = 1", pos: "left-[6%] top-[22%]", delay: "0s" },
  { text: "e^(iπ) + 1 = 0", pos: "right-[8%] top-[18%]", delay: "1.5s" },
  { text: "Σ 1/n² = π²/6", pos: "left-[12%] bottom-[18%]", delay: "3s" },
  { text: "∇·E = ρ/ε₀", pos: "right-[14%] bottom-[22%]", delay: "2s" },
  { text: "PV = nRT", pos: "left-[45%] top-[10%]", delay: "4s" },
];

async function getData() {
  "use cache";
  const { data: sections } = await supabase
    .from("sections")
    .select("code, name")
    .order("code");
  const { count: chapterCount } = await supabase
    .from("chapters")
    .select("*", { count: "exact", head: true });
  return { sections: sections ?? [], chapterCount: chapterCount ?? 0 };
}

export default async function Home() {
  const { sections, chapterCount } = await getData();

  return (
    <main className="overflow-hidden">
      {/* ================= 1. HERO ================= */}
      <section className="relative isolate overflow-hidden bg-[#f7f9ff] text-[#0b0f1e]">
        {/* moving colored lights */}
        <div className="blob left-[-10%] top-[-10%] h-[500px] w-[500px] bg-[#1240e0]" />
        <div className="blob right-[-5%] top-[20%] h-[420px] w-[420px] bg-[#c084fc]" style={{ animationDelay: "-5s" }} />
        <div className="blob bottom-[-20%] left-[30%] h-[400px] w-[400px] bg-[#ff6f59]" style={{ animationDelay: "-9s" }} />
        {/* grid lines */}
        <div className="grid-bg absolute inset-0" />
        {/* floating formulas */}
        {formulas.map((f) => (
          <span
            key={f.text}
            className={`float absolute hidden font-mono text-sm text-[#1240e0]/30 md:block ${f.pos}`}
            style={{ animationDelay: f.delay }}
          >
            {f.text}
          </span>
        ))}

        <div className="relative mx-auto max-w-6xl px-6 pb-28 pt-24 text-center">
          <p className="rise glass mx-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-gray-700">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
            Nouveau : la plateforme des prépas tunisiennes
          </p>

          <h1
            className="rise mt-8 font-title text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl"
            style={{ animationDelay: "0.1s" }}
          >
            Réussis ta prépa,
            <br />
            <span className="gradient-text">chapitre par chapitre.</span>
          </h1>

          <p
            className="rise mx-auto mt-6 max-w-2xl text-lg text-gray-600"
            style={{ animationDelay: "0.2s" }}
          >
            Cours, TD corrigés, DS et sujets de concours pour MP, PC, PT et BG.
            Tout le programme, rangé et prêt à réviser.
          </p>

          <div className="rise mt-10 flex flex-wrap justify-center gap-4" style={{ animationDelay: "0.3s" }}>
            <NextLink
              href="#sections"
              className="rounded-full bg-[#1240e0] px-7 py-3.5 font-semibold text-white shadow-[0_15px_40px_-10px_rgba(18,64,224,0.7)] transition hover:scale-105"
            >
              Commencer gratuitement →
            </NextLink>
            <NextLink
              href="/signup"
              className="glass rounded-full px-7 py-3.5 font-semibold text-[#0b0f1e] transition hover:scale-105"
            >
              Créer un compte
            </NextLink>
          </div>

          {/* stats */}
          <div
            className="rise mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-4"
            style={{ animationDelay: "0.4s" }}
          >
            {[
              { n: String(sections.length), label: "sections" },
              { n: "10", label: "matières" },
              { n: `${chapterCount}+`, label: "chapitres" },
            ].map((s) => (
              <div key={s.label} className="glass rounded-2xl p-5">
                <p className="gradient-text font-title text-3xl font-bold sm:text-4xl">{s.n}</p>
                <p className="mt-1 text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* scrolling subjects band */}
        <div className="relative border-y border-[#1240e0]/10 bg-white/60 py-4">
          <div className="marquee gap-10 text-gray-400">
            {[...subjectsBand, ...subjectsBand].map((s, i) => (
              <span key={i} className="flex items-center gap-10 whitespace-nowrap font-title text-lg">
                {s} <span className="text-[#ff8a6b]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 2. SECTIONS ================= */}
      <section id="sections" className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#1240e0]">
          Étape 1
        </p>
        <h2 className="mt-2 font-title text-4xl font-bold">Choisis ta section</h2>

        <div className="isolate mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((s) => {
            const info = sectionInfo[s.code];
            return (
              <NextLink key={s.code} href={`/${s.code.toLowerCase()}`} className="glow-card group block">
                <div className="h-full rounded-3xl border border-gray-200 p-8">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br text-3xl text-white shadow-lg transition group-hover:rotate-6 group-hover:scale-110 ${info?.color ?? "from-blue-500 to-indigo-600"}`}
                  >
                    {info?.emoji ?? "★"}
                  </div>
                  <p className="mt-6 font-title text-5xl font-bold">{s.code}</p>
                  <p className="mt-2 text-gray-500">{info?.title ?? s.name}</p>
                  <p className="mt-8 inline-flex items-center gap-2 font-semibold text-[#1240e0]">
                    Voir les matières
                    <span className="transition group-hover:translate-x-1">→</span>
                  </p>
                </div>
              </NextLink>
            );
          })}
        </div>
      </section>

      {/* ================= 3. HOW IT WORKS ================= */}
      <section className="bg-[#f5f7ff]">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="text-center font-title text-4xl font-bold">
            Comment ça marche ?
          </h2>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              { n: "01", icon: "🎯", t: "Choisis ton chapitre", d: "Toutes les matières de 1ère et 2ème année, rangées comme ton programme." },
              { n: "02", icon: "📄", t: "Révise avec les fiches", d: "Cours clairs, TD corrigés en détail, DS et sujets de concours." },
              { n: "03", icon: "🚀", t: "Débloque tout", d: "Une partie est gratuite. L'abonnement ouvre l'accès à tous les documents." },
            ].map((step) => (
              <div key={step.n} className="relative rounded-3xl bg-white p-8 shadow-sm">
                <span className="absolute right-6 top-4 font-title text-6xl font-bold text-gray-100">
                  {step.n}
                </span>
                <p className="relative text-4xl">{step.icon}</p>
                <h3 className="relative mt-4 font-title text-xl font-bold">{step.t}</h3>
                <p className="relative mt-2 text-gray-600">{step.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 4. CALL TO ACTION ================= */}
      <section className="px-6 py-24">
        <div className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1240e0] via-[#8b5cf6] to-[#ff6f59] px-8 py-16 text-center text-white shadow-[0_30px_80px_-20px_rgba(139,92,246,0.6)]">
          <div className="blob left-[-10%] top-[-40%] h-[300px] w-[300px] bg-white" />
          <div className="blob bottom-[-40%] right-[-5%] h-[300px] w-[300px] bg-[#ffd166]" style={{ animationDelay: "-6s" }} />
          <h2 className="relative font-title text-4xl font-bold sm:text-5xl">
            Prêt à tout déchirer aux concours ? 🚀
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/90">
            Crée ton compte gratuit en 30 secondes et commence à réviser maintenant.
          </p>
          <NextLink
            href="/signup"
            className="relative mt-8 inline-block rounded-full bg-white px-8 py-4 font-semibold text-[#1240e0] shadow-xl transition hover:scale-105"
          >
            Je m&apos;inscris gratuitement
          </NextLink>
        </div>
      </section>

      {/* ================= 5. FOOTER ================= */}
      <footer className="border-t border-gray-100 py-10 text-center text-sm text-gray-500">
        © 2026 Prépa Sfax · Fait avec ❤️ à Sfax
      </footer>
    </main>
  );
}
