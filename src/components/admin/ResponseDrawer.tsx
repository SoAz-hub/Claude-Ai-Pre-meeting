"use client";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { displayOccupation, displaySource, formatDateTime } from "@/lib/analytics";
import type { Participant } from "@/lib/schema";

export function ResponseDrawer({ participant: p, onClose }: { participant: Participant | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!p) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [p, onClose]);

  if (!p) return null;
  const items: [string, string | string[] | null][] = [
    ["S2 · Pekerjaan", displayOccupation(p)],
    ["S3 · Mengetahui Claude melalui", displaySource(p)],
    ["S4 · Tahap kebiasaan dengan Claude", p.claude_experience],
    ["S5 · Alat AI yang pernah digunakan", p.ai_tools_used],
    ["S6 · Kekerapan menggunakan AI", p.ai_usage_frequency],
    ["S7 · Sebab belajar Claude", p.learning_purposes_other ? [...p.learning_purposes, `Butiran lain-lain: ${p.learning_purposes_other}`] : p.learning_purposes],
    ["S8 · Matlamat utama", p.learning_goal],
    ["S9 · Cabaran terbesar", p.current_challenge],
    ["S10 · Harapan daripada kelas", p.class_expectations],
    ["S11 · Topik untuk tenaga pengajar", p.additional_questions],
  ];

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <div className="absolute inset-0 bg-navy/40 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col bg-white shadow-2xl animate-slide-in-right">
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-brand">Jawapan individu</p>
            <h2 id="drawer-title" className="mt-1 truncate text-xl font-bold text-navy">{p.nickname}</h2>
            <p className="mt-0.5 text-xs text-slate-500">Dihantar {formatDateTime(p.submitted_at)}</p>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Tutup" className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            <X className="size-5" />
          </button>
        </header>
        <dl className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          {items.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-navy">
                {Array.isArray(value) ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {value.map((v) => <li key={v} className="rounded-lg bg-brand-50 px-2.5 py-1 text-[13px] text-navy">{v}</li>)}
                  </ul>
                ) : value ? (
                  <p className="whitespace-pre-wrap break-words">{value}</p>
                ) : (
                  <p className="italic text-slate-400">Tiada jawapan</p>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}
