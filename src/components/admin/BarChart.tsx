"use client";
import type { Count } from "@/lib/analytics";

/**
 * Horizontal single-series bar list. One hue (brand blue) encodes magnitude;
 * labels and values are in text inks. Each row shows a native tooltip and a
 * hover highlight; the row itself is the (large) hit target.
 */
export function BarChart({
  title, subtitle, data, total, multi, limit,
}: { title: string; subtitle?: string; data: Count[]; total: number; multi?: boolean; limit?: number }) {
  const rows = limit ? data.slice(0, limit) : data;
  const max = Math.max(1, ...rows.map((d) => d.count));
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <header className="mb-5">
        <h3 className="text-[15px] font-semibold text-navy">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          {subtitle ?? (multi ? "Boleh pilih lebih daripada satu · % responden" : "% responden")}
        </p>
      </header>
      {total === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">Belum ada jawapan.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((d) => (
            <li key={d.label} className="group" title={`${d.label}: ${d.count} daripada ${total} (${d.pct.toFixed(1)}%)`}>
              <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]">
                <span className="truncate text-slate-700 group-hover:text-navy">{d.label}</span>
                <span className="shrink-0 tabular-nums text-slate-500">
                  <span className="font-semibold text-navy">{d.count}</span> · {Math.round(d.pct)}%
                </span>
              </div>
              <div className="h-2 rounded-r-[4px] bg-slate-100">
                <div
                  className="h-full rounded-r-[4px] bg-brand transition-all duration-700 ease-out group-hover:bg-navy"
                  style={{ width: `${(d.count / max) * 100}%`, minWidth: d.count ? 4 : 0 }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
