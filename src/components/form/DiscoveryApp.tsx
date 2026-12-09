"use client";
import { useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { FormWizard } from "./FormWizard";
import { IntroScreen } from "./IntroScreen";
import { SuccessScreen } from "./SuccessScreen";
import { EMPTY_ANSWERS, type Answers, type Errors } from "./types";

type Stage = "boot" | "intro" | "form" | "success";

const DRAFT_KEY = "cad:draft:v2-ms";
const SUBMITTED_KEY = "cad:submitted:v1";

interface Draft { answers: Answers; step: number; submissionId: string }

function newId() {
  return crypto.randomUUID();
}

export function DiscoveryApp() {
  const [stage, setStage] = useState<Stage>("boot");
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [step, setStep] = useState(0);
  const [submissionId, setSubmissionId] = useState("");
  const [hasDraft, setHasDraft] = useState(false);
  const [done, setDone] = useState<{ name: string; demo?: boolean } | null>(null);

  // Restore from storage after mount (keeps SSR output deterministic).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
    try {
      const submitted = localStorage.getItem(SUBMITTED_KEY);
      if (submitted) {
        setDone(JSON.parse(submitted));
        setStage("success");
        return;
      }
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as Draft;
        setAnswers({ ...EMPTY_ANSWERS, ...d.answers });
        setStep(Math.min(Math.max(d.step ?? 0, 0), 6));
        setSubmissionId(d.submissionId || newId());
        setHasDraft(Object.values(d.answers ?? {}).some((v) => (Array.isArray(v) ? v.length : v)));
      } else {
        setSubmissionId(newId());
      }
    } catch {
      setSubmissionId(newId());
    }
    setStage("intro");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Persist the draft so a refresh or accidental close doesn't lose answers.
  useEffect(() => {
    if (stage !== "form" || !submissionId) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, step, submissionId } satisfies Draft));
    } catch { /* storage full or disabled */ }
  }, [answers, step, submissionId, stage]);

  const update = useCallback(<K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }));
  }, []);

  const submit = async (): Promise<{ fieldErrors?: Errors; error?: string } | void> => {
    let res: Response;
    try {
      res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...answers, submission_id: submissionId, website: "" }),
      });
    } catch {
      return { error: "Tidak dapat menghubungi pelayan. Semak sambungan internet anda dan cuba lagi." };
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return { fieldErrors: data.fieldErrors, error: data.error ?? "Sesuatu tidak kena. Sila cuba lagi." };
    }
    const result = { name: answers.nickname.trim(), demo: Boolean(data.demo) };
    try {
      localStorage.setItem(SUBMITTED_KEY, JSON.stringify(result));
      localStorage.removeItem(DRAFT_KEY);
    } catch { /* ignore */ }
    setDone(result);
    setStage("success");
  };

  const reset = () => {
    try { localStorage.removeItem(SUBMITTED_KEY); localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setAnswers(EMPTY_ANSWERS);
    setStep(0);
    setSubmissionId(newId());
    setHasDraft(false);
    setDone(null);
    setStage("intro");
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" aria-hidden />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        {stage === "form" && (
          <span className="hidden text-xs font-medium text-slate-400 sm:block">Kemajuan disimpan secara automatik</span>
        )}
      </header>

      <main className={`relative z-10 flex flex-1 justify-center px-5 pb-16 sm:px-8 ${stage === "form" ? "items-start pt-2 sm:pt-6" : "items-center"}`}>
        {stage === "boot" && <div className="h-40" aria-busy="true" />}
        {stage === "intro" && <IntroScreen hasDraft={hasDraft} onStart={() => setStage("form")} />}
        {stage === "form" && (
          <FormWizard answers={answers} step={step} setStep={setStep} update={update} onSubmit={submit} onExit={() => { setHasDraft(true); setStage("intro"); }} />
        )}
        {stage === "success" && <SuccessScreen name={done?.name} demo={done?.demo} onReset={reset} />}
      </main>

      <footer className="relative z-10 pb-6 text-center text-xs text-slate-400">
        Claude Smart Circle · Penerokaan Pra-Kelas Claude AI
      </footer>
    </div>
  );
}
