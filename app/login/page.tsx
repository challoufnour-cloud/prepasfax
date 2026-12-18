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
    <main className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-[#f7f9ff] px-6 py-16">
      <div className="blob left-[-10%] top-[-10%] h-[420px] w-[420px] bg-[#1240e0]" />
      <div className="blob bottom-[-15%] right-[-10%] h-[420px] w-[420px] bg-[#ff6f59]" style={{ animationDelay: "-7s" }} />
      <div className="grid-bg absolute inset-0" />

      <div className="rise glass relative w-full max-w-md rounded-3xl p-8 sm:p-10">
        <p className="text-4xl">👋</p>
        <h1 className="mt-3 font-title text-4xl font-bold">
          Bon <span className="gradient-text">retour</span> !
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
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#1240e0] focus:ring-4 focus:ring-[#1240e0]/15"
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
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#1240e0] focus:ring-4 focus:ring-[#1240e0]/15"
            />
          </label>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">⚠️ {error}</p>
          )}

          <button
            disabled={busy}
            className="mt-2 rounded-full bg-gradient-to-r from-[#1240e0] to-[#8b5cf6] py-3.5 font-semibold text-white shadow-[0_15px_40px_-10px_rgba(18,64,224,0.7)] transition hover:scale-[1.02] disabled:opacity-60"
          >
            {busy ? "Connexion…" : "Se connecter →"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Pas encore de compte ?{" "}
          <NextLink href="/signup" className="font-semibold text-[#1240e0] hover:underline">
            Inscris-toi gratuitement
          </NextLink>
        </p>
      </div>
    </main>
  );
}
