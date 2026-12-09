"use client";
import { AlertCircle, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getBrowserSupabase } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isSupabaseConfigured) { router.push("/admin"); return; }
    if (!email.trim() || !password) { setError("Sila masukkan e-mel dan kata laluan anda."); return; }
    setLoading(true);
    try {
      const supabase = getBrowserSupabase();
      const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) {
        setError(authError.message === "Invalid login credentials" ? "E-mel atau kata laluan salah." : authError.message);
        return;
      }
      const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
      if (rpcError || !isAdmin) {
        await supabase.auth.signOut();
        setError(rpcError ? "Akses admin tidak dapat disahkan. Sila cuba lagi." : "Akaun ini tidak mempunyai akses admin.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Ralat rangkaian. Sila cuba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const input = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-navy placeholder:text-slate-400 shadow-sm transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15";

  return (
    <div className="relative grid min-h-dvh place-items-center px-5 py-10">
      <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" aria-hidden />
      <div className="relative w-full max-w-sm animate-fade-up">
        <Logo className="justify-center" />
        <form onSubmit={submit} noValidate className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-navy/5">
          <span className="grid size-11 place-items-center rounded-xl bg-navy text-white"><Lock className="size-5" /></span>
          <h1 className="mt-4 text-xl font-bold text-navy">Log masuk admin</h1>
          <p className="mt-1 text-sm text-slate-500">Akses jawapan dan analisis peserta.</p>

          {!isSupabaseConfigured && (
            <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">Mod demo — Supabase belum dikonfigurasi. Teruskan untuk melihat data contoh.</p>
          )}

          <div className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-navy">
              E-mel
              <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="anda@contoh.com" disabled={!isSupabaseConfigured} />
            </label>
            <label className="block text-sm font-medium text-navy">
              Kata laluan
              <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input} placeholder="••••••••" disabled={!isSupabaseConfigured} />
            </label>
          </div>

          {error && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700 animate-fade-in">
              <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
            </p>
          )}

          <Button type="submit" loading={loading} className="mt-6 w-full py-3.5">
            {isSupabaseConfigured ? (loading ? "Sedang log masuk…" : "Log masuk") : "Teruskan ke dashboard demo"}
          </Button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">Kawasan terhad · penganjur yang dibenarkan sahaja</p>
      </div>
    </div>
  );
}
