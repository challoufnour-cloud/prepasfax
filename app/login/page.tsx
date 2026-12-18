// File: app/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { createBrowserSupabase } from "@/lib/supabase-browser";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const supabase = createBrowserSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      setError("Email ou mot de passe incorrect");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <main className="paper relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-6 py-16">
      <div className="pointer-events-none absolute bottom-0 left-[6%] top-0 hidden w-0.5 bg-red-300/70 md:block" />

      <div className="rise relative w-full max-w-md rounded-3xl border-2 border-[#0b0f1e] bg-white p-8 shadow-[6px_6px_0_#0b0f1e] sm:p-10">
        <span className="tape" />
        <p className="-rotate-2 font-hand text-3xl text-[#5b8def]">Re-bonjour 👋</p>
        <h1 className="mt-3 font-title text-4xl font-bold">
          Bon <span className="highlight">retour</span> !
        </h1>
        <p className="mt-2 text-gray-600">Connecte-toi pour continuer tes révisions.</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <label className="text-sm font-semibold text-gray-700">
            Email
            <input
              type="email"
              placeholder="toi@exemple.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#5b8def] focus:ring-4 focus:ring-[#b9d4ff]/60"
            />
          </label>
          <label className="text-sm font-semibold text-gray-700">
            Mot de passe
            <input
              type="password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#5b8def] focus:ring-4 focus:ring-[#b9d4ff]/60"
            />
          </label>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">⚠️ {error}</p>
          )}

          <button
            disabled={busy}
            className="brutal mt-2 rounded-2xl bg-[#b9d4ff] py-3.5 font-semibold text-[#0b0f1e] disabled:opacity-60"
          >
            {busy ? "Connexion…" : "Se connecter →"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Pas encore de compte ?{" "}
          <NextLink href="/signup" className="font-semibold text-[#5b8def] hover:underline">
            Inscris-toi gratuitement
          </NextLink>
        </p>
      </div>
    </main>
  );
}
