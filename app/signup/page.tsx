// File: app/signup/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { createBrowserSupabase } from "@/lib/supabase-browser";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setBusy(true);
    const supabase = createBrowserSupabase();
    const { error } = await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) {
      setError(
        error.message.includes("registered")
          ? "Un compte existe déjà avec cet email."
          : "Erreur : " + error.message
      );
      return;
    }
    // "Confirm email" is OFF in Supabase, so the user is logged in right away
    router.push("/");
    router.refresh();
  }

  return (
    <main className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-[#f7f9ff] px-6 py-16">
      <div className="blob right-[-10%] top-[-10%] h-[420px] w-[420px] bg-[#8b5cf6]" />
      <div className="blob bottom-[-15%] left-[-10%] h-[420px] w-[420px] bg-[#1240e0]" style={{ animationDelay: "-7s" }} />
      <div className="grid-bg absolute inset-0" />

      <div className="rise glass relative w-full max-w-md rounded-3xl p-8 sm:p-10">
        <p className="text-4xl">🚀</p>
        <h1 className="mt-3 font-title text-4xl font-bold">
          Crée ton <span className="gradient-text">compte</span>
        </h1>
        <p className="mt-2 text-gray-600">Gratuit, en 30 secondes. Accède tout de suite aux documents gratuits.</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <label className="text-sm font-semibold text-gray-700">
            Email
            <input
              type="email"
              placeholder="toi@exemple.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#8b5cf6] focus:ring-4 focus:ring-[#8b5cf6]/15"
            />
          </label>
          <label className="text-sm font-semibold text-gray-700">
            Mot de passe
            <input
              type="password"
              placeholder="8 caractères minimum"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#8b5cf6] focus:ring-4 focus:ring-[#8b5cf6]/15"
            />
          </label>

          {/* small strength bar */}
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-full transition ${
                  password.length >= i * 3 ? "bg-gradient-to-r from-[#8b5cf6] to-[#ff6f59]" : "bg-gray-200"
                }`}
              />
            ))}
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">⚠️ {error}</p>
          )}

          <button
            disabled={busy}
            className="mt-2 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ff6f59] py-3.5 font-semibold text-white shadow-[0_15px_40px_-10px_rgba(139,92,246,0.7)] transition hover:scale-[1.02] disabled:opacity-60"
          >
            {busy ? "Création…" : "Créer mon compte →"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Déjà un compte ?{" "}
          <NextLink href="/login" className="font-semibold text-[#1240e0] hover:underline">
            Se connecter
          </NextLink>
        </p>
      </div>
    </main>
  );
}
