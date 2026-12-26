// File: app/abonnement/page.tsx   (offers page: Mois / Semestre / Année)
import NextLink from "next/link";

// ✏️ Change prices here later (in DT)
const PLANS = [
  {
    id: "mois",
    name: "Mois",
    price: 25,
    per: "/ mois",
    note: "Pour tester ou réviser un DS",
    color: "#c9e0ff",
    rotate: -2,
    popular: false,
  },
  {
    id: "semestre",
    name: "Semestre",
    price: 119,
    per: "/ 5 mois",
    note: "≈ 24 DT par mois",
    color: "#fff3a3",
    rotate: 0,
    popular: true,
  },
  {
    id: "annee",
    name: "Année",
    price: 199,
    per: "/ 10 mois",
    note: "≈ 20 DT par mois · le meilleur prix",
    color: "#ccf5d3",
    rotate: 2,
    popular: false,
  },
];

const FEATURES = [
  "Tous les résumés de cours",
  "Tous les TD corrigés",
  "Les devoirs surveillés corrigés",
  "Les sujets de concours",
  "Les nouveautés dès leur sortie",
];

// ✏️ Put the real WhatsApp number here (8 digits, without +216)
const WHATSAPP = "00000000";

export default function AbonnementPage() {
  return (
    <div className="paper min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {/* ===== title ===== */}
        <div className="text-center">
          <p className="font-hand text-2xl text-[#5b8def]">🔒 Ce document est réservé aux abonnés</p>
          <h1 className="mt-2 font-title text-4xl font-bold sm:text-5xl">
            Choisis ton <span className="highlight">abonnement</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-gray-600">
            Un seul abonnement débloque tout le contenu Premium de ta section et de ton année.
          </p>
        </div>

        {/* ===== plans ===== */}
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.id}
              className="relative rounded-3xl border-2 border-[#0b0f1e] bg-white p-7 shadow-[6px_6px_0_#0b0f1e] transition hover:-translate-y-2"
              style={{ transform: `rotate(${p.rotate}deg)` }}
            >
              {p.popular && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 rotate-[-3deg] rounded-full border-2 border-[#0b0f1e] bg-[#ffb3c6] px-4 py-1 text-sm font-bold">
                  ⭐ Le plus choisi
                </span>
              )}
              <div
                className="inline-block rounded-xl border-2 border-[#0b0f1e] px-3 py-1 font-title font-bold"
                style={{ background: p.color }}
              >
                {p.name}
              </div>
              <p className="mt-5">
                <span className="font-title text-5xl font-bold">{p.price}</span>
                <span className="ml-1 text-xl font-bold">DT</span>
                <span className="ml-2 text-gray-500">{p.per}</span>
              </p>
              <p className="mt-1 font-hand text-xl text-[#5b8def]">{p.note}</p>

              <ul className="mt-6 space-y-2 text-sm">
                {FEATURES.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="font-bold text-green-600">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href={`https://wa.me/216${WHATSAPP}?text=${encodeURIComponent(
                  `Bonjour, je veux l'abonnement ${p.name} (${p.price} DT) sur Prépa Sfax.`
                )}`}
                target="_blank"
                className="brutal mt-7 block rounded-full py-3 text-center font-semibold"
                style={{ background: p.color }}
              >
                Je choisis {p.name} →
              </a>
            </div>
          ))}
        </div>

        {/* ===== how to subscribe ===== */}
        <section className="mt-20">
          <h2 className="text-center font-title text-3xl font-bold">
            Comment <span className="highlight">s&apos;abonner</span> ?
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { n: 1, icon: "👆", t: "Choisis ton offre", d: "Clique sur « Je choisis » : un message WhatsApp s'ouvre." },
              { n: 2, icon: "💸", t: "Paie", d: "Par D17 ou virement bancaire. On t'envoie les coordonnées." },
              { n: 3, icon: "🎉", t: "C'est activé !", d: "Envoie la preuve de paiement : ton compte passe Premium en moins de 24 h." },
            ].map((s) => (
              <div key={s.n} className="rounded-3xl border-2 border-dashed border-[#0b0f1e]/40 bg-white/80 p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0b0f1e] bg-[#b9d4ff] font-bold">
                    {s.n}
                  </span>
                  <span className="text-2xl">{s.icon}</span>
                </div>
                <p className="mt-3 font-semibold">{s.t}</p>
                <p className="mt-1 text-sm text-gray-600">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== already subscribed ===== */}
        <p className="mt-14 text-center text-gray-600">
          Déjà abonné ?{" "}
          <NextLink href="/login" className="font-semibold text-[#5b8def] underline">
            Connecte-toi
          </NextLink>
          <span className="ml-2 font-hand text-xl">et profite 😉</span>
        </p>
      </div>
    </div>
  );
}
