import NextLink from "next/link";

export default function AbonnementPage() {
  return (
    <main className="p-10 max-w-xl">
      <h1 className="text-3xl font-bold">🔒 Document réservé aux abonnés</h1>
      <p className="mt-4">
        Ce document fait partie de l'abonnement Premium. Abonne-toi pour accéder
        à tous les TD corrigés, devoirs et sujets de concours de ta section.
      </p>
      <p className="mt-4">
        Déjà abonné ? <NextLink href="/login" className="text-blue-600 underline">Connecte-toi</NextLink>.
      </p>
    </main>
  );
}