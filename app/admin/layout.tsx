// File: app/admin/layout.tsx
// Shared frame for every admin page: title + tabs.
import AdminNav from "@/components/admin-nav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="paper min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="-rotate-1 font-hand text-2xl text-[#5b8def]">Espace administrateur 🛠️</p>
        <h1 className="font-title text-4xl font-bold">
          <span className="highlight">Prépa Sfax</span> · Admin
        </h1>
        <div className="mt-6">
          <AdminNav />
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
