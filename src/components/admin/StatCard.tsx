import type { ReactNode } from "react";

export function StatCard({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: ReactNode; icon: ReactNode }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <span className="grid size-8 place-items-center rounded-lg bg-brand-50 text-brand">{icon}</span>
      </div>
      <p title={typeof value === "string" ? value : undefined} className="mt-3 truncate text-2xl font-bold tracking-tight text-navy sm:text-3xl">{value}</p>
      {hint && <p className="mt-1 truncate text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
