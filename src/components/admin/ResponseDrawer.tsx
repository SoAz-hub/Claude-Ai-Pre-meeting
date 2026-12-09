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
    ["Q2 · Occupation", displayOccupation(p)],
    ["Q3 · Heard about Claude via", displaySource(p)],
    ["Q4 · Claude familiarity", p.claude_experience],
    ["Q5 · AI tools used", p.ai_tools_used],
    ["Q6 · AI usage frequency", p.ai_usage_frequency],
    ["Q7 · Why learn Claude", p.learning_purposes_other ? [...p.learning_purposes, `Other detail: ${p.learning_purposes_other}`] : p.learning_purposes],
    ["Q8 · Main goal", p.learning_goal],
    ["Q9 · Biggest challenge", p.current_challenge],
    ["Q10 · Hopes to gain", p.class_expectations],
    ["Q11 · Topics for instructor", p.additional_questions],
  ];

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <div className="absolute inset-0 bg-navy/40 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col bg-white shadow-2xl animate-slide-in-right">
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-brand">Individual response</p>
            <h2 id="drawer-title" className="mt-1 truncate text-xl font-bold text-navy">{p.nickname}</h2>
            <p className="mt-0.5 text-xs text-slate-500">Submitted {formatDateTime(p.submitted_at)}</p>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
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
                  <p className="italic text-slate-400">No answer</p>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}
