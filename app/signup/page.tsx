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
    <main className="p-10 max-w-sm">
      <h1 className="text-3xl font-bold">Créer un compte</h1>
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border rounded p-2"
        />
        <input
          type="password"
          placeholder="Mot de passe (8 caractères minimum)"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border rounded p-2"
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={busy} className="bg-blue-600 text-white rounded p-2 disabled:opacity-50">
          {busy ? "Création…" : "Créer mon compte"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Déjà un compte ?{" "}
        <NextLink href="/login" className="text-blue-600 underline">Se connecter</NextLink>
      </p>
    </main>
  );
}
