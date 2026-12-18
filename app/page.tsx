// File: app/page.tsx   (v3: "cahier de prépa" design, pastel blue)
import NextLink from "next/link";
import { supabase } from "@/lib/supabase";

// One post-it per section
const notes: Record<string, { title: string; color: string; rot: number; doodle: string }> = {
  MP: { title: "Maths & Physique", color: "bg-[#fff3a3]", rot: -3, doodle: "∫ ∑ ∞" },
  PC: { title: "Physique & Chimie", color: "bg-[#ffd1dc]", rot: 2, doodle: "H₂O ⚗" },
  PT: { title: "Physique & Techno", color: "bg-[#c9e8ff]", rot: -2, doodle: "⚙ ⟂ ∠" },
  BG: { title: "Biologie & Géologie", color: "bg-[#ccf5d3]", rot: 3, doodle: "🧬 🌋" },
};

const subjects = [
  "Mathématiques", "Physique", "Chimie", "Informatique", "Sciences de l'ingénieur",
  "Technologie", "Biologie", "Géologie", "Français", "Anglais",
];

async function getData() {
  "use cache";
  const { data: sections } = await supabase.from("sections").select("code, name").order("code");
  const { count } = await supabase.from("chapters").select("*", { count: "exact", head: true });
  return { sections: sections ?? [], chapterCount: count ?? 0 };
}

export default async function Home() {
  const { sections, chapterCount } = await getData();

  return (
    <main className="overflow-hidden">
      {/* ================= 1. HERO on grid paper ================= */}
      <section className="paper relative">
        {/* red margin line, like a real copy */}
        <div className="pointer-events-none absolute bottom-0 left-[6%] top-0 hidden w-0.5 bg-red-300/70 md:block" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-16 lg:grid-cols-2">
          {/* ---- left: text ---- */}
          <div className="rise">
            <p className="inline-block -rotate-2 font-hand text-3xl text-[#5b8def]">
              Salut futur ingénieur 👋
            </p>
            <h1 className="mt-4 font-title text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
              Réussis ta prépa,{" "}
              <span className="highlight">chapitre par chapitre.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-gray-600">
              Cours clairs, TD corrigés, DS et sujets de concours pour{" "}
              <b className="text-[#0b0f1e]">MP, PC, PT et BG</b>, écrits par une
              enseignante qui connaît la prépa par cœur.
            </p>

            <div className="relative mt-10 flex flex-wrap items-center gap-4">
              <NextLink
                href="#sections"
                className="brutal rounded-2xl bg-[#b9d4ff] px-7 py-4 font-semibold text-[#0b0f1e]"
              >
                Commencer maintenant →
              </NextLink>
              <NextLink href="/signup" className="brutal rounded-2xl bg-white px-7 py-4 font-semibold">
                Créer un compte
              </NextLink>

              {/* hand-drawn arrow + note */}
              <div className="pointer-events-none absolute -bottom-20 left-24 hidden items-start gap-1 sm:flex">
                <svg width="70" height="60" viewBox="0 0 70 60" fill="none" className="text-[#ff6f59]">
                  <path d="M60 55 C 40 50, 20 35, 18 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M10 16 L18 6 L26 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="mt-8 -rotate-6 font-hand text-2xl text-[#ff6f59]">c&apos;est gratuit !</span>
              </div>
            </div>
          </div>

          {/* ---- right: stack of papers ---- */}
          <div className="relative mx-auto h-[440px] w-full max-w-md">
            {/* back sheets */}
            <div className="sheet absolute inset-4 rounded-xl" style={{ transform: "rotate(7deg)" }} />
            <div className="sheet absolute inset-2 rounded-xl" style={{ transform: "rotate(-4deg)" }} />

            {/* front sheet: a corrected TD */}
            <div className="sheet float absolute inset-0 rounded-xl p-7" style={{ animationDuration: "9s" }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">MP · 1ère année</p>
                  <p className="mt-1 font-title text-xl font-bold">TD 3 — Nombres complexes</p>
                </div>
                {/* red grade in a circle */}
                <span className="flex h-16 w-16 rotate-12 items-center justify-center rounded-full border-[3px] border-red-500 font-hand text-2xl font-bold text-red-500">
                  18/20
                </span>
              </div>

              <div className="mt-6 space-y-[14px] font-mono text-[15px] leading-[18px] text-gray-700">
                <p><b>Exercice 1.</b> Résoudre dans ℂ :</p>
                <p className="pl-4">z² − 2z + 5 = 0</p>
                <p className="pl-4">Δ = 4 − 20 = −16 = (4i)²</p>
                <p className="relative pl-4">
                  z = 1 ± 2i
                  <span className="absolute -right-1 -top-3 -rotate-6 font-hand text-2xl text-red-500">Bien vu ! ✓</span>
                </p>
                <p><b>Exercice 2.</b> Montrer que |e^(iθ)| = 1</p>
                <p className="relative pl-4">
                  |e^(iθ)|² = cos²θ + sin²θ
                  <span className="absolute bottom-[-6px] left-3 h-[3px] w-48 -rotate-1 rounded bg-red-400/70" />
                </p>
              </div>

              {/* coffee stain ☕ */}
              <span className="pointer-events-none absolute bottom-6 right-8 h-20 w-20 rounded-full border-[6px] border-amber-700/10" />
            </div>

            {/* sticky note on top */}
            <div
              className="postit sway absolute -right-4 -top-6 w-36 bg-[#fff3a3] p-4 text-center"
              style={{ transform: "rotate(6deg)" }}
            >
              <span className="tape" />
              <p className="font-title text-3xl font-bold">{chapterCount}+</p>
              <p className="font-hand text-xl leading-5">chapitres prêts à réviser</p>
            </div>

            {/* small pink note */}
            <div
              className="postit absolute -bottom-6 -left-6 w-40 bg-[#ffd1dc] p-4"
              style={{ transform: "rotate(-7deg)" }}
            >
              <p className="font-hand text-xl leading-6">Concours 2027 : on est prêts ! 💪</p>
            </div>
          </div>
        </div>

        {/* washi tape band with subjects */}
        <div className="relative -mb-6 -rotate-1 border-y-2 border-[#0b0f1e] bg-[#ffe066] py-3">
          <div className="marquee gap-8 font-title text-lg font-bold">
            {[...subjects, ...subjects].map((s, i) => (
              <span key={i} className="flex items-center gap-8 whitespace-nowrap">
                {s} <span className="text-[#5b8def]">✶</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 2. SECTIONS as post-its ================= */}
      <section id="sections" className="bg-white pb-24 pt-28">
        <div className="mx-auto max-w-6xl px-6">
          <p className="font-hand text-3xl text-[#ff6f59]">Étape 1</p>
          <h2 className="font-title text-4xl font-bold sm:text-5xl">
            Choisis ta <span className="highlight">section</span>
          </h2>

          <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {sections.map((s) => {
              const n = notes[s.code] ?? { title: s.name, color: "bg-[#fff3a3]", rot: 0, doodle: "★" };
              return (
                <NextLink
                  key={s.code}
                  href={`/${s.code.toLowerCase()}`}
                  className={`postit group block aspect-square p-7 ${n.color}`}
                  style={{ transform: `rotate(${n.rot}deg)` }}
                >
                  <span className="tape" />
                  <p className="font-hand text-2xl text-gray-500">{n.doodle}</p>
                  <p className="mt-2 font-title text-6xl font-bold">{s.code}</p>
                  <p className="mt-2 font-hand text-2xl leading-7">{n.title}</p>
                  <p className="absolute bottom-6 left-7 font-semibold text-[#5b8def] group-hover:underline">
                    Voir les matières →
                  </p>
                </NextLink>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 3. HOW IT WORKS ================= */}
      <section className="paper py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center font-title text-4xl font-bold sm:text-5xl">
            Comment ça <span className="highlight">marche</span> ?
          </h2>

          <div className="relative mt-16 grid gap-10 md:grid-cols-3">
            {/* dashed path between the steps */}
            <svg className="pointer-events-none absolute left-[16%] top-8 hidden h-16 w-[68%] md:block" viewBox="0 0 600 60" fill="none" preserveAspectRatio="none">
              <path d="M0 30 C 100 0, 200 60, 300 30 S 500 0, 600 30" stroke="#8fb6ff" strokeWidth="2" strokeDasharray="8 8" />
            </svg>

            {[
              { n: "1", icon: "🎯", t: "Choisis ton chapitre", d: "Toutes les matières, rangées exactement comme ton programme." },
              { n: "2", icon: "✍️", t: "Révise et entraîne-toi", d: "Cours, TD corrigés pas à pas, DS et vrais sujets de concours." },
              { n: "3", icon: "🏆", t: "Cartonne au concours", d: "Une partie est gratuite, l'abonnement débloque tout le reste." },
            ].map((step, i) => (
              <div key={step.n} className="relative text-center">
                <span
                  className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#0b0f1e] bg-white font-title text-2xl font-bold shadow-[4px_4px_0_#0b0f1e]"
                  style={{ transform: `rotate(${i % 2 ? 6 : -6}deg)` }}
                >
                  {step.n}
                </span>
                <p className="mt-6 text-4xl">{step.icon}</p>
                <h3 className="mt-3 font-title text-xl font-bold">{step.t}</h3>
                <p className="mx-auto mt-2 max-w-xs text-gray-600">{step.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 4. WHAT STUDENTS SAY (post-its) ================= */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-title text-4xl font-bold sm:text-5xl">
            Pourquoi <span className="highlight">Prépa Sfax</span> ?
          </h2>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {[
              { t: "Tout au même endroit", d: "Fini les photos floues de cours sur WhatsApp. Tout est propre, rangé, en PDF.", c: "bg-[#c9e8ff]", r: -2 },
              { t: "Des corrections claires", d: "Chaque TD est corrigé étape par étape, comme en classe.", c: "bg-[#fff3a3]", r: 1.5 },
              { t: "Fait en Tunisie 🇹🇳", d: "Adapté au programme des IPEI et aux concours nationaux.", c: "bg-[#ffd1dc]", r: -1 },
            ].map((x) => (
              <div key={x.t} className={`postit p-8 ${x.c}`} style={{ transform: `rotate(${x.r}deg)` }}>
                <span className="tape" />
                <h3 className="font-title text-2xl font-bold">{x.t}</h3>
                <p className="mt-3 font-hand text-2xl leading-7 text-gray-700">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 5. CALL TO ACTION ================= */}
      <section className="paper px-6 py-24">
        <div className="brutal relative mx-auto max-w-4xl rounded-3xl bg-[#b9d4ff] px-8 py-16 text-center text-[#0b0f1e]">
          <span className="pointer-events-none absolute -left-4 -top-8 -rotate-12 font-hand text-5xl text-[#ff6f59]">Go !</span>
          <h2 className="font-title text-4xl font-bold sm:text-5xl">Prêt à tout déchirer aux concours ?</h2>
          <p className="mx-auto mt-4 max-w-xl text-gray-700">
            Crée ton compte gratuit en 30 secondes et commence à réviser dès ce soir.
          </p>
          <NextLink
            href="/signup"
            className="brutal mt-8 inline-block rounded-2xl bg-[#ffe066] px-8 py-4 font-semibold text-[#0b0f1e]"
          >
            Je m&apos;inscris gratuitement ✍️
          </NextLink>
        </div>
      </section>

      {/* ================= 6. FOOTER ================= */}
      <footer className="border-t-2 border-[#0b0f1e] bg-white py-10 text-center">
        <p className="font-hand text-2xl">Fait avec ❤️ à Sfax</p>
        <p className="mt-1 text-sm text-gray-500">© 2026 Prépa Sfax</p>
      </footer>
    </main>
  );
}
