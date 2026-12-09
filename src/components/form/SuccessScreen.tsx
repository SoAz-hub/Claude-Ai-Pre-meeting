import { CalendarCheck } from "lucide-react";

export function SuccessScreen({ name, demo, onReset }: { name?: string; demo?: boolean; onReset: () => void }) {
  return (
    <div className="mx-auto w-full max-w-lg text-center">
      <svg viewBox="0 0 56 56" className="mx-auto size-24 animate-pop" aria-hidden>
        <circle cx="28" cy="28" r="26" fill="#EEF3FB" />
        <circle className="check-circle" cx="28" cy="28" r="26" fill="none" stroke="#3769B5" strokeWidth="2.5" />
        <path className="check-mark" d="M17 29l7 7 15-15" fill="none" stroke="#3769B5" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 className="mt-8 text-3xl font-bold tracking-tight text-navy sm:text-4xl animate-fade-up [animation-delay:500ms]">
        Semuanya Sudah Siap{name ? `, ${name}` : ""}!
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600 animate-fade-up [animation-delay:600ms]">
        Terima kasih kerana meluangkan masa untuk berkongsi maklumat anda. Jawapan anda telah berjaya direkodkan.
      </p>
      <div className="mt-8 inline-flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-navy shadow-sm animate-fade-up [animation-delay:700ms]">
        <CalendarCheck className="size-5 text-brand" aria-hidden />
        Jumpa anda di sesi pembelajaran Claude AI bersama Claude Smart Circle!
      </div>
      {demo && (
        <p className="mt-6 text-xs text-amber-700 animate-fade-in">
          Mod demo: Supabase belum dikonfigurasi, jadi jawapan ini disemak tetapi tidak disimpan.
        </p>
      )}
      <p className="mt-10 text-xs text-slate-400 animate-fade-in [animation-delay:900ms]">
        Berkongsi peranti ini?{" "}
        <button onClick={onReset} className="font-medium text-slate-500 underline-offset-4 hover:text-brand hover:underline">
          Mulakan jawapan baharu
        </button>
      </p>
    </div>
  );
}
