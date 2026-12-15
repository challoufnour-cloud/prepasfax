// File: components/upload-form.tsx
"use client";

import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase-browser";
import { createDocument } from "@/app/admin/actions";

type Option = { id: number; label: string };

// "Nombres Complexes TD1.pdf" -> "1734280000000-nombres-complexes-td1.pdf"
function safeFileName(name: string) {
  const clean = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // remove accents
    .replace(/[^a-zA-Z0-9.]+/g, "-") // spaces & symbols -> "-"
    .toLowerCase();
  return `${Date.now()}-${clean}`;
}

export default function UploadForm({ chapters }: { chapters: Option[] }) {
  const [chapterId, setChapterId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("td");
  const [isPremium, setIsPremium] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return;
    const form = e.currentTarget;
    setBusy(true);

    // 1. upload the PDF to Storage
    setStatus("Envoi du fichier…");
    const supabase = createBrowserSupabase();
    const filePath = safeFileName(file.name);
    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(filePath, file, { contentType: "application/pdf" });
    if (uploadError) {
      setStatus("Erreur upload : " + uploadError.message);
      setBusy(false);
      return;
    }

    // 2. save the document row in the database
    setStatus("Enregistrement…");
    const result = await createDocument({
      chapterId: Number(chapterId),
      title,
      type,
      isPremium,
      filePath,
    });
    if (result.error) {
      setStatus("Erreur : " + result.error);
      setBusy(false);
      return;
    }

    setStatus("✅ Document ajouté !");
    setTitle("");
    setFile(null);
    form.reset();
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        Chapitre
        <select
          required
          value={chapterId}
          onChange={(e) => setChapterId(e.target.value)}
          className="border rounded p-2"
        >
          <option value="">— Choisir un chapitre —</option>
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        Titre
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="TD 2 — Nombres complexes"
          className="border rounded p-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        Type
        <select value={type} onChange={(e) => setType(e.target.value)} className="border rounded p-2">
          <option value="cours">Résumé de cours</option>
          <option value="td">TD corrigé</option>
          <option value="ds">Devoir surveillé</option>
          <option value="concours">Concours</option>
        </select>
      </label>

      <label className="flex items-center gap-2">
        <input type="checkbox" checked={isPremium} onChange={(e) => setIsPremium(e.target.checked)} />
        Premium (réservé aux abonnés)
      </label>

      <label className="flex flex-col gap-1">
        Fichier PDF
        <input
          type="file"
          accept="application/pdf"
          required
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>

      <button disabled={busy} className="bg-blue-600 text-white rounded p-2 disabled:opacity-50">
        {busy ? "Envoi…" : "Ajouter le document"}
      </button>

      {status && <p>{status}</p>}
    </form>
  );
}
