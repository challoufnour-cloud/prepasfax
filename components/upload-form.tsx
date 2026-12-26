// File: components/upload-form.tsx   (v2: step-by-step, buttons instead of long lists)
"use client";

import { useMemo, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase-browser";
import { createDocument } from "@/app/admin/actions";

export type ChapterOption = {
  id: number;
  title: string;
  year: number;
  subject_code: string;
  subject_name: string;
};

const icons: Record<string, string> = {
  maths: "📐", phys: "⚛️", chim: "🧪", info: "💻", sti: "⚙️",
  techno: "🛠️", fr: "📖", en: "💬", bio: "🧬", geo: "🌋",
};

const types = [
  { v: "cours", label: "Cours", long: "Résumé de cours", color: "bg-[#c9e8ff]" },
  { v: "td", label: "TD", long: "TD corrigé", color: "bg-[#ccf5d3]" },
  { v: "ds", label: "DS", long: "Devoir surveillé", color: "bg-[#ffe7b8]" },
  { v: "concours", label: "Concours", long: "Sujet de concours", color: "bg-[#e4d9ff]" },
];

// "Nombres Complexes TD1.pdf" -> "1734280000000-nombres-complexes-td1.pdf"
function safeFileName(name: string) {
  const clean = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9.]+/g, "-")
    .toLowerCase();
  return `${Date.now()}-${clean}`;
}

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#0b0f1e] text-sm font-bold ${
          done ? "bg-[#ccf5d3]" : "bg-white"
        }`}
      >
        {done ? "✓" : n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <div className="mt-2">{children}</div>
      </div>
    </div>
  );
}

const pill = (active: boolean, color = "bg-[#b9d4ff]") =>
  `rounded-xl border-2 px-3 py-2 text-sm font-semibold transition ${
    active ? `border-[#0b0f1e] ${color} shadow-[3px_3px_0_#0b0f1e]` : "border-gray-200 bg-white hover:border-[#0b0f1e]"
  }`;

export default function UploadForm({ chapters }: { chapters: ChapterOption[] }) {
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState(0);
  const [chapterId, setChapterId] = useState(0);
  const [type, setType] = useState("td");
  const [title, setTitle] = useState("");
  const [titleTouched, setTitleTouched] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  // list of subjects (once each)
  const subjects = useMemo(() => {
    const m = new Map<string, string>();
    chapters.forEach((c) => m.set(c.subject_code, c.subject_name));
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [chapters]);

  const chapterList = chapters.filter((c) => c.subject_code === subject && c.year === year);
  const chapter = chapters.find((c) => c.id === chapterId);

  // automatic title, e.g. "TD — Nombres complexes", until the admin types their own
  const autoTitle = chapter ? `${types.find((t) => t.v === type)?.label} — ${chapter.title}` : "";
  const shownTitle = titleTouched ? title : autoTitle;

  function pickFile(f: File | undefined | null) {
    if (!f) return;
    if (f.type !== "application/pdf") {
      setStatus("⚠️ Seuls les fichiers PDF sont acceptés.");
      return;
    }
    setStatus("");
    setFile(f);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file || !chapterId || !shownTitle.trim()) return;
    setBusy(true);

    setStatus("📤 Envoi du fichier…");
    const supabase = createBrowserSupabase();
    const filePath = safeFileName(file.name);
    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(filePath, file, { contentType: "application/pdf" });
    if (uploadError) {
      setStatus("❌ Erreur upload : " + uploadError.message);
      setBusy(false);
      return;
    }

    setStatus("💾 Enregistrement…");
    const result = await createDocument({ chapterId, title: shownTitle.trim(), type, isPremium, filePath });
    if (result.error) {
      setStatus("❌ Erreur : " + result.error);
      setBusy(false);
      return;
    }

    // keep subject / year / chapter, so several documents can be added in a row
    setStatus(`✅ « ${shownTitle} » ajouté !`);
    setFile(null);
    setTitle("");
    setTitleTouched(false);
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
      {/* 1. subject */}
      <Step n={1} title="Matière" done={!!subject}>
        <div className="flex flex-wrap gap-2">
          {subjects.map(([code, name]) => (
            <button
              key={code}
              type="button"
              onClick={() => { setSubject(code); setChapterId(0); }}
              className={pill(subject === code)}
            >
              {icons[code] ?? "📘"} {name}
            </button>
          ))}
        </div>
      </Step>

      {/* 2. year */}
      {subject && (
        <Step n={2} title="Année" done={!!year}>
          <div className="flex gap-2">
            {[1, 2].map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => { setYear(y); setChapterId(0); }}
                className={pill(year === y, "bg-[#fff3a3]")}
              >
                {y === 1 ? "1ère année" : "2ème année"}
              </button>
            ))}
          </div>
        </Step>
      )}

      {/* 3. chapter */}
      {subject && year > 0 && (
        <Step n={3} title="Chapitre" done={!!chapterId}>
          {chapterList.length === 0 ? (
            <p className="text-sm text-gray-500">Aucun chapitre. Ajoute-le dans l&apos;onglet 🧩 Chapitres.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {chapterList.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChapterId(c.id)}
                  className={`${pill(chapterId === c.id)} flex items-center gap-2 text-left`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs ring-1 ring-gray-300">
                    {i + 1}
                  </span>
                  <span className="truncate">{c.title}</span>
                </button>
              ))}
            </div>
          )}
        </Step>
      )}

      {/* 4 to 7: only once a chapter is chosen */}
      {chapter && (
        <>
          <Step n={4} title="Type de document" done>
            <div className="flex flex-wrap gap-2">
              {types.map((t) => (
                <button key={t.v} type="button" onClick={() => setType(t.v)} className={pill(type === t.v, t.color)}>
                  {t.long}
                </button>
              ))}
            </div>
          </Step>

          <Step n={5} title="Titre (proposé automatiquement, tu peux le modifier)" done={!!shownTitle.trim()}>
            <input
              required
              value={shownTitle}
              onChange={(e) => { setTitle(e.target.value); setTitleTouched(true); }}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-[#5b8def] focus:ring-4 focus:ring-[#b9d4ff]/60"
            />
          </Step>

          <Step n={6} title="Accès" done>
            <div className="inline-flex rounded-xl border-2 border-[#0b0f1e] p-1">
              <button
                type="button"
                onClick={() => setIsPremium(false)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${!isPremium ? "bg-[#ccf5d3]" : ""}`}
              >
                🆓 Gratuit
              </button>
              <button
                type="button"
                onClick={() => setIsPremium(true)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${isPremium ? "bg-[#ffd1dc]" : ""}`}
              >
                🔒 Premium
              </button>
            </div>
          </Step>

          <Step n={7} title="Fichier PDF" done={!!file}>
            <label
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files?.[0]); }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                dragging ? "border-[#5b8def] bg-[#e3eeff]" : file ? "border-green-400 bg-green-50" : "border-gray-300 bg-[#fdfcf7] hover:border-[#5b8def]"
              }`}
            >
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
              {file ? (
                <>
                  <span className="text-3xl">📄</span>
                  <span className="mt-2 font-semibold">{file.name}</span>
                  <span className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(1)} Mo · clique pour changer</span>
                </>
              ) : (
                <>
                  <span className="text-3xl">⬆️</span>
                  <span className="mt-2 font-semibold">Glisse ton PDF ici</span>
                  <span className="text-xs text-gray-500">ou clique pour choisir un fichier</span>
                </>
              )}
            </label>
          </Step>

          {/* summary + send */}
          <div className="rounded-2xl bg-[#f4f8ff] p-4 text-sm">
            <p>
              <b>Récap :</b> {chapter.subject_name} · {chapter.year === 1 ? "1ère" : "2ème"} année · {chapter.title} ·{" "}
              {types.find((t) => t.v === type)?.long} · {isPremium ? "🔒 Premium" : "🆓 Gratuit"}
            </p>
          </div>

          <button
            disabled={busy || !file || !shownTitle.trim()}
            className="brutal w-full rounded-2xl bg-[#b9d4ff] py-3.5 font-semibold disabled:opacity-50"
          >
            {busy ? "Envoi…" : "➕ Ajouter le document"}
          </button>
        </>
      )}

      {status && <p className="rounded-xl bg-white px-4 py-2 font-medium">{status}</p>}
    </form>
  );
}
