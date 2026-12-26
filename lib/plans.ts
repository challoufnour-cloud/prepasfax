// File: lib/plans.ts   (offers + payment details, used by several pages)

// ✏️ Change prices / durations here
export const PLANS = [
  { id: "mois", name: "Mois", price: 25, months: 1, per: "/ mois", note: "Pour tester ou réviser un DS", color: "#c9e0ff", rotate: -2, popular: false },
  { id: "semestre", name: "Semestre", price: 119, months: 5, per: "/ 5 mois", note: "≈ 24 DT par mois", color: "#fff3a3", rotate: 0, popular: true },
  { id: "annee", name: "Année", price: 199, months: 10, per: "/ 10 mois", note: "≈ 20 DT par mois · le meilleur prix", color: "#ccf5d3", rotate: 2, popular: false },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export function getPlan(id: string | undefined | null) {
  return PLANS.find((p) => p.id === id);
}

// ✏️ Put the real payment details here
export const PAYMENT_INFO = {
  d17: "00 000 000", // D17 phone number
  ribName: "Nom Prénom", // account holder
  rib: "00 000 0000000000000 00", // RIB (20 digits)
};
