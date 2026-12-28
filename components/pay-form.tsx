// File: components/pay-form.tsx   (v2: D17 only, student uploads the receipt)
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase-browser";

type Props = {
  userId: string;
  plan: string;
  amount: number;
  section: string;
  year: number;
};

export default function PayForm({ userId, plan, amount, section, year }: Props) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  function pickFile(f: File | undefined | null) {
    if (!f) return;
    const ok = f.type.startsWith("image/") || f.type === "application/pdf";
    if (!ok) return setStatus("⚠️ Envoie une photo (jpg, png) ou un PDF.");
    if (f.size > 5 * 1024 * 1024) return setStatus("⚠️ Fichier trop lourd (max 5 Mo).");
    setStatus("");
    setFile(f);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    const supabase = createBrowserSupabase();

    // 1. receipt goes into receipts/<user id>/...
    setStatus("📤 Envoi du reçu…");
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("receipts").upload(path, file, { contentType: file.type });
    if (upErr) {
      setStatus("❌ " + upErr.message);
      return setBusy(false);
    }

    // 2. the request itself
    setStatus("💾 Enregistrement de la demande…");
    const { error } = await supabase.from("payment_requests").insert({
      user_id: userId,
      section_code: section,
      year,
      plan,
      method: "d17",
      amount,
      receipt_path: path,
    });
    if (error) {
      setStatus("❌ " + error.message);
      return setBusy(false);
    }

    router.push("/espace?demande=ok");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <p className="font-semibold">Capture d&apos;écran de ton paiement D17</p>
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files?.[0]); }}
          className={`mt-2 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed p-7 text-center transition ${
            file ? "border-green-400 bg-green-50" : "border-gray-300 bg-[#fdfcf7] hover:border-[#5b8def]"
          }`}
        >
          <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
          <span className="text-3xl">{file ? "🧾" : "📸"}</span>
          <span className="mt-2 font-semibold">{file ? file.name : "Capture du paiement D17"}</span>
          <span className="text-xs text-gray-500">{file ? "clique pour changer" : "clique ou glisse le fichier ici (max 5 Mo)"}</span>
        </label>
      </div>

      <button
        disabled={busy || !file}
        className="brutal w-full rounded-full bg-[#b9d4ff] py-3.5 font-semibold disabled:opacity-50"
      >
        {busy ? "Envoi…" : `Envoyer ma demande (${amount} DT)`}
      </button>
      {status && <p className="rounded-xl bg-white px-4 py-2 text-sm font-medium">{status}</p>}
    </form>
  );
}
