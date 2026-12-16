import { connection } from "next/server";
import NextLink from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase-server";

export default async function Header() {
  await connection(); // computed for each visitor, never prerendered
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  // runs on the server when the logout button is clicked
  async function logout() {
    "use server";
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
    redirect("/");
  }

  return (
    <header className="flex justify-between items-center px-10 py-4 border-b">
      <NextLink href="/" className="font-bold">Prépa Sfax</NextLink>
      {user ? (
        <form action={logout} className="flex gap-3 items-center">
          <span className="text-sm text-gray-600">{user.email}</span>
          <button className="text-sm underline">Déconnexion</button>
        </form>
      ) : (
        <div className="flex gap-4 text-sm">
          <NextLink href="/login" className="underline">Se connecter</NextLink>
          <NextLink href="/signup" className="bg-blue-600 text-white rounded px-3 py-1">S'inscrire</NextLink>
        </div>
      )}
    </header>
  );
}