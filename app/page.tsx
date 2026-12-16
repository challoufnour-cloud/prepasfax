import NextLink from "next/link";
import { supabase } from "@/lib/supabase";

// Short description shown on each section card
const descriptions: Record<string, string> = {
  MP: "Mathématiques et Physique",
  PC: "Physique et Chimie",
  PT: "Physique et Technologie",
};

async function getSections() {
  "use cache";
  const { data } = await supabase
    .from("sections")
    .select("code, name")
    .order("code");
  return data ?? [];
}

export default async function Home() {
  const sections = await getSections();

  return (
    <main>
      {/* 1. Hero band */}
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">
            Cycle préparatoire
          </p>
          <h1 className="font-title text-4xl font-bold leading-tight sm:text-5xl">
            Réussis ta prépa,
            <br />
            chapitre par chapitre.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">
            Cours, TD, DS et sujets de concours pour MP, PC et PT, préparés par
            une enseignante expérimentée.
          </p>
          <NextLink
            href="#sections"
            className="mt-8 inline-block rounded-full bg-accent px-6 py-3 font-semibold text-white hover:opacity-90"
          >
            Choisir ma section
          </NextLink>
        </div>
      </section>

      {/* 2. Section cards */}
      <section id="sections" className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="font-title text-2xl font-bold">Choisis ta section</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {sections.map((s) => (
            <NextLink
              key={s.code}
              href={`/${s.code.toLowerCase()}`}
              className="group rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-brand hover:shadow-lg"
            >
              <span className="font-title text-4xl font-bold text-brand">
                {s.code}
              </span>
              <p className="mt-3 text-gray-600">
                {descriptions[s.code] ?? s.name}
              </p>
              <p className="mt-6 text-sm font-semibold text-brand group-hover:underline">
                Voir les matières →
              </p>
            </NextLink>
          ))}
        </div>
      </section>

      {/* 3. How it works */}
      <section className="bg-soft">
        <div className="mx-auto grid max-w-5xl gap-8 px-6 py-16 sm:grid-cols-3">
          <div>
            <p className="text-3xl">📚</p>
            <h3 className="mt-2 font-title text-lg font-bold">Tout le programme</h3>
            <p className="mt-1 text-gray-600">
              Toutes les matières de 1ère et 2ème année, rangées par chapitre.
            </p>
          </div>
          <div>
            <p className="text-3xl">✍️</p>
            <h3 className="mt-2 font-title text-lg font-bold">TD corrigés</h3>
            <p className="mt-1 text-gray-600">
              Des exercices avec corrections détaillées pour t&apos;entraîner.
            </p>
          </div>
          <div>
            <p className="text-3xl">🔓</p>
            <h3 className="mt-2 font-title text-lg font-bold">Gratuit + Premium</h3>
            <p className="mt-1 text-gray-600">
              Une partie est gratuite. L&apos;abonnement débloque tout le reste.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Footer */}
      <footer className="border-t py-8 text-center text-sm text-gray-500">
        © 2026 Prépa Sfax
      </footer>
    </main>
  );
}
