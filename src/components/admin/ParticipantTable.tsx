"use client";
import { ChevronLeft, ChevronRight, ChevronRight as Arrow } from "lucide-react";
import { useState } from "react";
import { displayOccupation, formatDateTime } from "@/lib/analytics";
import type { Participant } from "@/lib/schema";

const PAGE_SIZE = 15;

export function ParticipantTable({ rows, onSelect }: { rows: Participant[]; onSelect: (p: Participant) => void }) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = rows.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h3 className="text-[15px] font-semibold text-navy">Senarai Peserta</h3>
          <p className="text-xs text-slate-500">Terkini dahulu · klik satu baris untuk melihat jawapan penuh</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium tabular-nums text-slate-600">{rows.length}</span>
      </header>

      {rows.length === 0 ? (
        <p className="px-6 py-14 text-center text-sm text-slate-400">Tiada peserta yang sepadan dengan penapis semasa.</p>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium">Pekerjaan</th>
                  <th className="px-4 py-3 font-medium">Pengalaman Claude</th>
                  <th className="px-4 py-3 font-medium">Penggunaan AI</th>
                  <th className="px-4 py-3 font-medium">Dihantar</th>
                  <th className="w-10 px-4 py-3"><span className="sr-only">Buka</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((p) => (
                  <tr
                    key={p.id}
                    tabIndex={0}
                    onClick={() => onSelect(p)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(p))}
                    className="group cursor-pointer transition-colors hover:bg-brand-50/50 focus:bg-brand-50/60 focus:outline-none"
                  >
                    <td className="px-6 py-3.5 font-medium text-navy">{p.nickname}</td>
                    <td className="max-w-48 truncate px-4 py-3.5 text-slate-600">{displayOccupation(p)}</td>
                    <td className="max-w-64 truncate px-4 py-3.5 text-slate-600">{p.claude_experience}</td>
                    <td className="px-4 py-3.5 text-slate-600">{p.ai_usage_frequency}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-slate-500">{formatDateTime(p.submitted_at)}</td>
                    <td className="px-4 py-3.5 text-slate-300 group-hover:text-brand"><Arrow className="size-4" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile list */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {visible.map((p) => (
              <li key={p.id}>
                <button onClick={() => onSelect(p)} className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-slate-50">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand">
                    {p.nickname.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-navy">{p.nickname}</span>
                    <span className="block truncate text-xs text-slate-500">{displayOccupation(p)} · {formatDateTime(p.submitted_at)}</span>
                  </span>
                  <Arrow className="size-4 text-slate-300" />
                </button>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <footer className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:px-6">
              <span className="tabular-nums">
                {current * PAGE_SIZE + 1}–{Math.min(rows.length, (current + 1) * PAGE_SIZE)} daripada {rows.length}
              </span>
              <div className="flex gap-1">
                <button onClick={() => setPage(current - 1)} disabled={current === 0} aria-label="Halaman sebelumnya" className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent"><ChevronLeft className="size-4" /></button>
                <span className="px-2 py-1.5 tabular-nums">{current + 1} / {pages}</span>
                <button onClick={() => setPage(current + 1)} disabled={current >= pages - 1} aria-label="Halaman seterusnya" className="rounded-lg p-1.5 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent"><ChevronRight className="size-4" /></button>
              </div>
            </footer>
          )}
        </>
      )}
    </section>
  );
}
