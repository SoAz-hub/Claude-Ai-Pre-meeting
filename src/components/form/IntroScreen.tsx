import { ArrowRight, Clock, ListChecks, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TOTAL_QUESTIONS } from "@/lib/questions";

export function IntroScreen({ onStart, hasDraft }: { onStart: () => void; hasDraft: boolean }) {
  return (
    <div className="mx-auto w-full max-w-2xl text-center">
      <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand shadow-sm animate-fade-up">
        <span className="size-1.5 rounded-full bg-brand" aria-hidden />
        Claude AI – Penerokaan Pra-Kelas
      </p>
      <h1 className="mt-6 text-4xl font-bold tracking-tight text-navy sm:text-5xl md:text-6xl animate-fade-up [animation-delay:80ms]">
        Jom Berkenalan!
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg animate-fade-up [animation-delay:160ms]">
        Setiap orang mempunyai latar belakang, pengalaman dan matlamat pembelajaran yang berbeza. Sebelum sesi
        kita bermula, kami ingin mengenali anda supaya pengalaman pembelajaran ini lebih relevan dan bermakna.
      </p>

      <div className="mx-auto mt-9 grid max-w-md grid-cols-2 gap-3 animate-fade-up [animation-delay:240ms]">
        <Stat icon={<Clock className="size-4.5" />} value="2–3 minit" label="Anggaran masa" />
        <Stat icon={<ListChecks className="size-4.5" />} value={`${TOTAL_QUESTIONS} soalan`} label="Dalam 7 langkah ringkas" />
      </div>

      <div className="mt-9 animate-fade-up [animation-delay:320ms]">
        <Button onClick={onStart} className="w-full px-8 py-4 text-base sm:w-auto" autoFocus>
          {hasDraft ? "Sambung dari tempat terakhir" : "Mula Sekarang"}
          <ArrowRight className="size-4.5" aria-hidden />
        </Button>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="size-3.5" aria-hidden />
          Jawapan anda adalah sulit dan hanya dilihat oleh tenaga pengajar Claude Smart Circle.
        </p>
      </div>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm">
      <span className="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand">{icon}</span>
      <p className="mt-3 text-base font-semibold text-navy">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
