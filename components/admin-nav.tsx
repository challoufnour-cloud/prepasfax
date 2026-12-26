// File: components/admin-nav.tsx
"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Vue d'ensemble", icon: "📊" },
  { href: "/admin/documents", label: "Documents", icon: "📄" },
  { href: "/admin/eleves", label: "Élèves", icon: "👩‍🎓" },
  { href: "/admin/chapitres", label: "Chapitres", icon: "🧩" },
  { href: "/admin/abonnements", label: "Abonnements", icon: "⭐" },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex flex-wrap gap-2">
      {tabs.map((t) => {
        const active = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
        return (
          <NextLink
            key={t.href}
            href={t.href}
            className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${
              active
                ? "border-[#0b0f1e] bg-[#b9d4ff] shadow-[3px_3px_0_#0b0f1e]"
                : "border-transparent bg-white hover:border-[#0b0f1e]"
            }`}
          >
            {t.icon} {t.label}
          </NextLink>
        );
      })}
    </nav>
  );
}
