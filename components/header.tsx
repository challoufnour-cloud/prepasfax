// File: components/header.tsx  (v2: + Mon espace)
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
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand font-title text-lg font-bold text-white">
            P
          </span>
          <span className="font-title text-lg font-bold">
            Prépa <span className="text-brand">Sfax</span>
          </span>
        </NextLink>

        {/* Right side */}
        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <NextLink
              href="/espace"
              className="flex items-center gap-2 rounded-full bg-[#eef2ff] px-4 py-2 font-semibold text-[#1240e0] transition hover:bg-[#1240e0] hover:text-white"
            >
              👤 Mon espace
            </NextLink>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-full border border-gray-300 px-4 py-2 font-semibold hover:border-brand hover:text-brand"
              >
                Déconnexion
              </button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm">
            <NextLink
              href="/login"
              className="px-3 py-2 font-semibold hover:text-brand"
            >
              Se connecter
            </NextLink>
            <NextLink
              href="/signup"
              className="rounded-full bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark"
            >
              S&apos;inscrire
            </NextLink>
          </div>
        )}
      </div>
    </header>
  );
}
