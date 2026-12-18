// File: components/header.tsx  (v3: + Mon espace, pastel blue)
import NextLink from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";

export default async function Header() {
  await connection();
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  async function logout() {
    "use server";
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
    redirect("/");
  }

  return (
    <header className="sticky top-0 z-10 border-b border-gray-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        {/* Logo */}
        <NextLink href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#0b0f1e] bg-[#b9d4ff] font-title text-lg font-bold text-[#0b0f1e]">
            P
          </span>
          <span className="font-title text-lg font-bold">
            Prépa <span className="text-[#5b8def]">Sfax</span>
          </span>
        </NextLink>

        {/* Right side */}
        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <NextLink
              href="/espace"
              className="flex items-center gap-2 rounded-full bg-[#e3eeff] px-4 py-2 font-semibold text-[#0b0f1e] transition hover:bg-[#b9d4ff]"
            >
              👤 Mon espace
            </NextLink>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-full border border-gray-300 px-4 py-2 font-semibold hover:border-[#5b8def] hover:text-[#5b8def]"
              >
                Déconnexion
              </button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm">
            <NextLink
              href="/login"
              className="px-3 py-2 font-semibold hover:text-[#5b8def]"
            >
              Se connecter
            </NextLink>
            <NextLink
              href="/signup"
              className="brutal rounded-full bg-[#b9d4ff] px-5 py-2 font-semibold text-[#0b0f1e]"
            >
              S&apos;inscrire
            </NextLink>
          </div>
        )}
      </div>
    </header>
  );
}
