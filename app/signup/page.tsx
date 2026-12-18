// File: app/signup/page.tsx  (v6: all field checks)
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { createBrowserSupabase } from "@/lib/supabase-browser";

// Password rules shown under the field
const rules = [
  { label: "8 caractères minimum", test: (p: string) => p.length >= 8 },
  { label: "Une majuscule (A-Z)", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Une minuscule (a-z)", test: (p: string) => /[a-z]/.test(p) },
  { label: "Un chiffre (0-9)", test: (p: string) => /\d/.test(p) },
  { label: "Un caractère spécial (! @ # ? …)", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

// 0-2 rules = Faible, 3-4 = Moyen, 5 = Fort
function getStrength(p: string) {
  const score = rules.filter((r) => r.test(p)).length;
  if (score === 5) return { label: "Fort", level: 3, color: "bg-green-500", text: "text-green-600" };
  if (score >= 3) return { label: "Moyen", level: 2, color: "bg-orange-400", text: "text-orange-500" };
  return { label: "Faible", level: 1, color: "bg-red-500", text: "text-red-500" };
}

// ---------- Email check ----------
// 1) valid format  2) no temporary/fake email  3) typo detection on ALL known providers
const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

const KNOWN_DOMAINS = [
  "gmail.com", "googlemail.com",
  "yahoo.com", "yahoo.fr", "ymail.com",
  "hotmail.com", "hotmail.fr", "outlook.com", "outlook.fr", "live.com", "live.fr", "msn.com",
  "icloud.com", "me.com", "proton.me", "protonmail.com", "aol.com", "gmx.com", "gmx.fr",
  "topnet.tn", "gnet.tn", "planet.tn",
];

const DISPOSABLE = [
  "yopmail.com", "yopmail.fr", "mailinator.com", "tempmail.com", "temp-mail.org",
  "10minutemail.com", "guerrillamail.com", "trashmail.com", "sharklasers.com",
  "getnada.com", "dispostable.com", "maildrop.cc", "fakeinbox.com", "throwawaymail.com",
];

// number of letter changes needed to go from a to b
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function checkEmail(e: string): { ok: boolean; msg: string; fix?: string } {
  const v = e.trim().toLowerCase();
  if (!v) return { ok: false, msg: "" };
  if (/\s/.test(v)) return { ok: false, msg: "L'email ne doit pas contenir d'espace." };
  if (!EMAIL_RE.test(v)) return { ok: false, msg: "Adresse email invalide (ex : toi@gmail.com)" };
  const [name, domain] = v.split("@");
  if (name.length < 2) return { ok: false, msg: "La partie avant @ est trop courte." };
  if (v.includes("..")) return { ok: false, msg: "Deux points de suite ne sont pas autorisés." };
  if (DISPOSABLE.includes(domain)) return { ok: false, msg: "Les emails temporaires ne sont pas acceptés." };
  if (!KNOWN_DOMAINS.includes(domain)) {
    // close to a known provider? → probably a typo
    const best = KNOWN_DOMAINS.map((k) => ({ k, d: distance(domain, k) })).sort((x, y) => x.d - y.d)[0];
    if (best.d > 0 && best.d <= 2) {
      return { ok: false, msg: `Tu voulais dire ${name}@${best.k} ?`, fix: `${name}@${best.k}` };
    }
  }
  return { ok: true, msg: "" };
}

// ---------- Name & phone checks ----------
// letters (accents ok), spaces, - and ', 2 to 30 characters
const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,30}$/;
function checkName(n: string) {
  const v = n.trim();
  if (!v) return "";
  if (v.length < 2) return "Trop court.";
  if (!NAME_RE.test(v)) return "Lettres uniquement.";
  return "";
}
// Tunisian number: 8 digits starting with 2, 3, 4, 5, 7 or 9
function checkPhone(p: string) {
  const v = p.replace(/\s/g, "");
  if (!v) return "";
  if (!/^\d+$/.test(v)) return "Chiffres uniquement.";
  if (v.length !== 8) return `8 chiffres (${v.length}/8).`;
  if (!/^[234579]/.test(v)) return "Doit commencer par 2, 3, 4, 5, 7 ou 9.";
  return "";
}

export default function SignupPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [section, setSection] = useState("");
  const [year, setYear] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!firstName.trim() || !lastName.trim() || checkName(firstName) || checkName(lastName)) {
      setError("Vérifie ton prénom et ton nom (lettres uniquement).");
      return;
    }
    if (checkPhone(phone) || !phone) {
      setError("Numéro de téléphone invalide : " + (checkPhone(phone) || "8 chiffres."));
      return;
    }
    if (!section || !year) {
      setError("Choisis ta section et ton année.");
      return;
    }
    if (!checkEmail(email).ok) {
      setError("Vérifie ton adresse email.");
      return;
    }
    const cleanPhone = phone.replace(/\s/g, "");
    if (password.length < 8 || getStrength(password).level === 1) {
      setError("Mot de passe trop faible : ajoute des majuscules, chiffres ou caractères spéciaux.");
      return;
    }
    setBusy(true);
    const supabase = createBrowserSupabase();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // saved into the profiles table by the database trigger
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: cleanPhone,
          section_code: section,
          year,
        },
      },
    });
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

      <div className="rise glass relative w-full max-w-lg rounded-3xl p-8 sm:p-10">
        <p className="text-4xl">🚀</p>
        <h1 className="mt-3 font-title text-4xl font-bold">
          Crée ton <span className="gradient-text">compte</span>
        </h1>
        <p className="mt-2 text-gray-600">Gratuit, en 30 secondes. Accède tout de suite aux documents gratuits.</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-gray-700">
              Prénom
              <input
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Yasmine"
                className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-normal outline-none transition focus:ring-4 ${!firstName ? "border-gray-200 focus:border-[#8b5cf6] focus:ring-[#8b5cf6]/15" : checkName(firstName) ? "border-red-300 focus:ring-red-300/20" : "border-green-400 focus:ring-green-400/20"}`}
              />
              {checkName(firstName) && <span className="mt-1 block text-xs font-normal text-red-500">{checkName(firstName)}</span>}
            </label>
            <label className="text-sm font-semibold text-gray-700">
              Nom
              <input
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Ben Ali"
                className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-normal outline-none transition focus:ring-4 ${!lastName ? "border-gray-200 focus:border-[#8b5cf6] focus:ring-[#8b5cf6]/15" : checkName(lastName) ? "border-red-300 focus:ring-red-300/20" : "border-green-400 focus:ring-green-400/20"}`}
              />
              {checkName(lastName) && <span className="mt-1 block text-xs font-normal text-red-500">{checkName(lastName)}</span>}
            </label>
          </div>

          <label className="text-sm font-semibold text-gray-700">
            Téléphone
            <div className="mt-1.5 flex">
              <span className="flex items-center rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 px-3 text-gray-500">
                🇹🇳 +216
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="20 123 456"
                inputMode="numeric"
                maxLength={11}
                className={`w-full rounded-r-xl border bg-white px-4 py-3 font-normal outline-none transition focus:ring-4 ${
                  !phone ? "border-gray-200 focus:border-[#8b5cf6] focus:ring-[#8b5cf6]/15" : checkPhone(phone) ? "border-red-300 focus:ring-red-300/20" : "border-green-400 focus:ring-green-400/20"
                }`}
              />
            </div>
            {checkPhone(phone) && <span className="mt-1 block text-xs font-normal text-red-500">{checkPhone(phone)}</span>}
          </label>

          {/* Section: 3 big clickable buttons */}
          <div>
            <p className="text-sm font-semibold text-gray-700">Section</p>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
              {["MP", "PC", "PT", "BG"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSection(s)}
                  className={`rounded-xl border py-3 font-title text-lg font-bold transition ${
                    section === s
                      ? "border-transparent bg-gradient-to-br from-[#1240e0] to-[#8b5cf6] text-white shadow-lg"
                      : "border-gray-200 bg-white hover:border-[#8b5cf6]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Year */}
          <div>
            <p className="text-sm font-semibold text-gray-700">Année</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {[
                { v: "1", label: "1ère année" },
                { v: "2", label: "2ème année" },
              ].map((y) => (
                <button
                  key={y.v}
                  type="button"
                  onClick={() => setYear(y.v)}
                  className={`rounded-xl border py-3 font-semibold transition ${
                    year === y.v
                      ? "border-transparent bg-gradient-to-br from-[#8b5cf6] to-[#ff6f59] text-white shadow-lg"
                      : "border-gray-200 bg-white hover:border-[#8b5cf6]"
                  }`}
                >
                  {y.label}
                </button>
              ))}
            </div>
          </div>

          <label className="text-sm font-semibold text-gray-700">
            Email
            <div className="relative">
              <input
                type="email"
                placeholder="toi@exemple.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 pr-10 font-normal outline-none transition focus:ring-4 ${
                  !email
                    ? "border-gray-200 focus:border-[#8b5cf6] focus:ring-[#8b5cf6]/15"
                    : checkEmail(email).ok
                      ? "border-green-400 focus:ring-green-400/20"
                      : "border-red-300 focus:ring-red-300/20"
                }`}
              />
              {email && (
                <span className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-lg">
                  {checkEmail(email).ok ? "✅" : "⚠️"}
                </span>
              )}
            </div>
            {email && checkEmail(email).msg && (
              <span className="mt-1.5 block text-xs font-normal text-red-500">
                {checkEmail(email).msg}{" "}
                {checkEmail(email).fix && (
                  <button
                    type="button"
                    onClick={() => setEmail(checkEmail(email).fix!)}
                    className="font-semibold text-[#1240e0] underline"
                  >
                    Corriger
                  </button>
                )}
              </span>
            )}
          </label>
          <label className="text-sm font-semibold text-gray-700">
            Mot de passe
            <input
              type="password"
              placeholder="Ex : Prepa2027!"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal outline-none transition focus:border-[#8b5cf6] focus:ring-4 focus:ring-[#8b5cf6]/15"
            />
          </label>

          {/* Strength meter + rules checklist */}
          {password.length > 0 && (
            <div className="rounded-xl bg-white/70 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Sécurité du mot de passe</span>
                <span className={`font-bold ${getStrength(password).text}`}>
                  {getStrength(password).label}
                </span>
              </div>
              <div className="mt-2 flex gap-1.5">
                {[1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                      getStrength(password).level >= i ? getStrength(password).color : "bg-gray-200"
                    }`}
                  />
                ))}
              </div>
              <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                {rules.map((r) => {
                  const ok = r.test(password);
                  return (
                    <li key={r.label} className={`flex items-center gap-2 transition ${ok ? "text-green-600" : "text-gray-400"}`}>
                      <span>{ok ? "✓" : "○"}</span>
                      {r.label}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">⚠️ {error}</p>
          )}

          <button
            disabled={busy || (password.length > 0 && getStrength(password).level === 1)}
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
