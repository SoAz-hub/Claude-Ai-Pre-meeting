"use client";
import {
  AlertCircle, Download, FileSpreadsheet, FileText, LogOut, RefreshCw, Search, ShieldAlert, Sparkles, TrendingUp, Users, X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { countBy, displaySource } from "@/lib/analytics";
import { download, toCSV, toXLSX } from "@/lib/export";
import {
  AI_TOOLS, CHALLENGES, DISCOVERY_SOURCES, EXPECTATIONS, EXPERIENCE_LEVELS, LEARNING_PURPOSES, OCCUPATIONS, OTHER, USAGE_FREQUENCIES,
} from "@/lib/questions";
import { generateSampleParticipants } from "@/lib/sample-data";
import type { Participant } from "@/lib/schema";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { BarChart } from "./BarChart";
import { ParticipantTable } from "./ParticipantTable";
import { ResponseDrawer } from "./ResponseDrawer";
import { StatCard } from "./StatCard";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "forbidden"; email: string }
  | { status: "ready"; rows: Participant[]; email: string; demo: boolean; loadedAt: number };

const NEW_TO_CLAUDE = new Set<string>([EXPERIENCE_LEVELS[0], EXPERIENCE_LEVELS[1]]);

async function fetchAll(): Promise<Participant[]> {
  const supabase = getBrowserSupabase();
  const pageSize = 1000;
  const all: Participant[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("participants")
      .select("*")
      .order("submitted_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    all.push(...(data as Participant[]));
    if (!data || data.length < pageSize) return all;
  }
}

export function Dashboard() {
  const router = useRouter();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [refreshing, setRefreshing] = useState(false);
  const [occupation, setOccupation] = useState("");
  const [experience, setExperience] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Participant | null>(null);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setState({ status: "ready", rows: generateSampleParticipants(), email: "demo@example.com", demo: true, loadedAt: Date.now() });
      return;
    }
    try {
      const supabase = getBrowserSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace("/admin/login"); return; }
      const { data: isAdmin, error: adminErr } = await supabase.rpc("is_admin");
      if (adminErr) throw new Error(adminErr.message);
      if (!isAdmin) { setState({ status: "forbidden", email: user.email ?? "" }); return; }
      const rows = await fetchAll();
      setState({ status: "ready", rows, email: user.email ?? "", demo: false, loadedAt: Date.now() });
    } catch (e) {
      setState({ status: "error", message: e instanceof Error ? e.message : "Ralat tidak diketahui" });
    }
  }, [router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    void load();
  }, [load]);

  const refresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const signOut = async () => {
    if (isSupabaseConfigured) await getBrowserSupabase().auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  const closeDrawer = useCallback(() => setSelected(null), []);
  const allRows = useMemo(() => (state.status === "ready" ? state.rows : []), [state]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRows.filter((p) =>
      (!occupation || p.occupation === occupation) &&
      (!experience || p.claude_experience === experience) &&
      (!q || p.nickname.toLowerCase().includes(q) || p.learning_goal.toLowerCase().includes(q)));
  }, [allRows, occupation, experience, query]);

  if (state.status === "loading") return <FullScreen><Spinner label="Memuatkan dashboard…" /></FullScreen>;
  if (state.status === "error") {
    return (
      <FullScreen>
        <Notice icon={<AlertCircle className="size-6" />} title="Jawapan tidak dapat dimuatkan" body={state.message}>
          <Button onClick={refresh} loading={refreshing}><RefreshCw className="size-4" /> Cuba lagi</Button>
          <Button variant="secondary" onClick={signOut}>Log keluar</Button>
        </Notice>
      </FullScreen>
    );
  }
  if (state.status === "forbidden") {
    return (
      <FullScreen>
        <Notice icon={<ShieldAlert className="size-6" />} title="Akses admin diperlukan"
          body={`${state.email} telah log masuk tetapi tidak disenaraikan sebagai admin. Minta pemilik projek menambah akaun anda ke jadual admins.`}>
          <Button variant="secondary" onClick={signOut}><LogOut className="size-4" /> Log keluar</Button>
        </Notice>
      </FullScreen>
    );
  }

  const total = filtered.length;
  const filtersActive = Boolean(occupation || experience || query);
  const last24h = filtered.filter((p) => state.loadedAt - new Date(p.submitted_at).getTime() < 864e5).length;
  const newToClaude = filtered.filter((p) => NEW_TO_CLAUDE.has(p.claude_experience)).length;
  const topOccupation = countBy(filtered, (p) => p.occupation)[0];

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-md bg-navy px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline">Admin</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="hidden text-xs text-slate-500 lg:inline">{state.email}</span>
            <Button variant="ghost" onClick={refresh} loading={refreshing} className="px-3 py-2" aria-label="Muat semula">
              {!refreshing && <RefreshCw className="size-4" />}<span className="hidden sm:inline">Muat semula</span>
            </Button>
            <ExportMenu
              disabled={total === 0}
              onCSV={() => download(toCSV(filtered), `peserta-${today()}.csv`, "text/csv;charset=utf-8")}
              onXLSX={() => download(toXLSX(filtered) as BlobPart, `peserta-${today()}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")}
            />
            <Button variant="ghost" onClick={signOut} className="px-3 py-2" aria-label="Log keluar">
              <LogOut className="size-4" /><span className="hidden sm:inline">Log keluar</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {state.demo && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <Sparkles className="mt-0.5 size-4 shrink-0" />
            <p><span className="font-semibold">Mod demo.</span> Supabase belum dikonfigurasi, jadi dashboard ini memaparkan data contoh. Masukkan kunci anda dalam <code className="rounded bg-amber-100 px-1">.env.local</code> untuk melihat jawapan sebenar.</p>
          </div>
        )}

        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Penerokaan Pra-Kelas</h1>
            <p className="mt-1 text-sm text-slate-500">Analisis peserta untuk sesi Claude AI bersama Claude Smart Circle.</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Cari</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama atau matlamat…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-9 pr-3 text-sm text-navy placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/15" />
          </label>
          <Select label="Pekerjaan" value={occupation} onChange={setOccupation} options={OCCUPATIONS} />
          <Select label="Pengalaman Claude" value={experience} onChange={setExperience} options={EXPERIENCE_LEVELS} />
          {filtersActive && (
            <button onClick={() => { setOccupation(""); setExperience(""); setQuery(""); }}
              className="inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-navy">
              <X className="size-4" /> Kosongkan
            </button>
          )}
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <StatCard label="Peserta" icon={<Users className="size-4" />} value={<span className="tabular-nums">{total}</span>}
            hint={filtersActive ? `daripada ${allRows.length} kesemuanya` : "Jumlah penghantaran"} />
          <StatCard label="24 jam lepas" icon={<TrendingUp className="size-4" />} value={<span className="tabular-nums">{last24h}</span>} hint="Penghantaran baharu" />
          <StatCard label="Baharu dengan Claude" icon={<Sparkles className="size-4" />}
            value={<span className="tabular-nums">{total ? Math.round((newToClaude / total) * 100) : 0}%</span>}
            hint={`${newToClaude} belum pernah guna Claude`} />
          <StatCard label="Pekerjaan teratas" icon={<FileText className="size-4" />} value={<span className="text-lg sm:text-xl" title={topOccupation?.label}>{topOccupation?.count ? topOccupation.label : "—"}</span>}
            hint={topOccupation?.count ? `${topOccupation.count} peserta` : "Tiada data"} />
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          <BarChart title="Sumber maklumat" subtitle="Di mana peserta mula-mula mendengar tentang Claude" data={countBy(filtered, (p) => p.discovery_source, DISCOVERY_SOURCES)} total={total} />
          <BarChart title="Tahap pengalaman Claude" data={countBy(filtered, (p) => p.claude_experience, EXPERIENCE_LEVELS, { sort: false })} total={total} />
          <BarChart title="Matlamat pembelajaran" subtitle="Sebab peserta ingin belajar Claude · boleh pilih lebih daripada satu" data={countBy(filtered, (p) => p.learning_purposes, LEARNING_PURPOSES)} total={total} multi />
          <BarChart title="Cabaran terbesar" data={countBy(filtered, (p) => p.current_challenge, CHALLENGES)} total={total} />
          <BarChart title="Harapan terhadap kelas" data={countBy(filtered, (p) => p.class_expectations, EXPECTATIONS)} total={total} multi />
          <BarChart title="Alat AI yang digunakan" data={countBy(filtered, (p) => p.ai_tools_used, AI_TOOLS)} total={total} multi />
          <BarChart title="Pekerjaan" data={countBy(filtered, (p) => p.occupation, OCCUPATIONS)} total={total} />
          <BarChart title="Kekerapan penggunaan AI" data={countBy(filtered, (p) => p.ai_usage_frequency, USAGE_FREQUENCIES, { sort: false })} total={total} />
        </div>

        <ParticipantTable key={`${occupation}|${experience}|${query}`} rows={filtered} onSelect={setSelected} />

        {(() => {
          const others = filtered.filter((p) => p.discovery_source === OTHER && p.discovery_source_other);
          return others.length > 0 ? (
            <p className="text-xs text-slate-500">
              Sumber &ldquo;Lain-lain&rdquo;: {Array.from(new Set(others.map(displaySource))).map((s) => s.slice(OTHER.length + 2)).join(", ")}
            </p>
          ) : null;
        })()}
      </main>

      <ResponseDrawer participant={selected} onClose={closeDrawer} />
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly string[] }) {
  return (
    <label className="sm:w-56">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className={`w-full cursor-pointer rounded-xl border bg-slate-50/60 px-3 py-2.5 text-sm focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/15 ${value ? "border-brand/50 text-navy" : "border-slate-200 text-slate-500"}`}>
        <option value="">Semua · {label}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

function ExportMenu({ onCSV, onXLSX, disabled }: { onCSV: () => void; onXLSX: () => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-navy";
  return (
    <div ref={ref} className="relative">
      <Button variant="brand" onClick={() => setOpen((o) => !o)} disabled={disabled} className="px-3.5 py-2" aria-label="Eksport" aria-haspopup="menu" aria-expanded={open}>
        <Download className="size-4" /> <span className="hidden sm:inline">Eksport</span>
      </Button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl animate-fade-in">
          <button role="menuitem" className={item} onClick={() => { onXLSX(); setOpen(false); }}>
            <FileSpreadsheet className="size-4 text-emerald-600" /> Excel (.xlsx)
          </button>
          <button role="menuitem" className={item} onClick={() => { onCSV(); setOpen(false); }}>
            <FileText className="size-4 text-brand" /> CSV (.csv)
          </button>
          <p className="px-3 pb-1 pt-1.5 text-[11px] text-slate-400">Mengeksport senarai yang ditapis</p>
        </div>
      )}
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

function FullScreen({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-dvh place-items-center px-5">{children}</div>;
}

function Spinner({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-3 text-sm text-slate-500" role="status">
      <span className="size-8 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand" />
      {label}
    </div>
  );
}

function Notice({ icon, title, body, children }: { icon: React.ReactNode; title: string; body: string; children: React.ReactNode }) {
  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-navy/5 animate-fade-up">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">{icon}</span>
      <h1 className="mt-4 text-xl font-bold text-navy">{title}</h1>
      <p className="mt-2 break-words text-sm text-slate-600">{body}</p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">{children}</div>
    </div>
  );
}
