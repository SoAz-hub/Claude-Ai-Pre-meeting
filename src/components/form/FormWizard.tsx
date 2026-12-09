"use client";
import { AlertCircle, ArrowLeft, ArrowRight, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SECTIONS, type Question } from "@/lib/questions";
import { ChoiceGroup, FieldError, TextArea, TextInput } from "./Fields";
import { validateSection, type Answers, type Errors } from "./types";

interface Props {
  answers: Answers;
  step: number;
  setStep: (s: number) => void;
  update: <K extends keyof Answers>(key: K, value: Answers[K]) => void;
  onSubmit: () => Promise<{ fieldErrors?: Errors; error?: string } | void>;
  onExit: () => void;
}

export function FormWizard({ answers, step, setStep, update, onSubmit, onExit }: Props) {
  const [errors, setErrors] = useState<Errors>({});
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submitLock = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const section = SECTIONS[step];
  const isLast = step === SECTIONS.length - 1;
  const progress = ((step + 1) / SECTIONS.length) * 100;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    update(key, value);
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggle = (q: Question, option: string) => {
    const current = answers[q.id] as string[];
    let next: string[];
    if (current.includes(option)) next = current.filter((o) => o !== option);
    else if (q.exclusiveOption === option) next = [option];
    else next = [...current.filter((o) => o !== q.exclusiveOption), option];
    set(q.id as keyof Answers, next as never);
  };

  const goNext = () => {
    const errs = validateSection(section, answers);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return focusFirstError();
    setDirection("forward");
    setStep(step + 1);
  };

  const goBack = () => {
    setErrors({});
    setSubmitError(null);
    if (step === 0) return onExit();
    setDirection("back");
    setStep(step - 1);
  };

  const submit = async () => {
    if (submitLock.current) return;
    // Re-validate every section; jump to the first one with a problem.
    for (let i = 0; i < SECTIONS.length; i++) {
      const errs = validateSection(SECTIONS[i], answers);
      if (Object.values(errs).some(Boolean)) {
        setErrors(errs);
        if (i !== step) { setDirection("back"); setStep(i); } else focusFirstError();
        return;
      }
    }
    submitLock.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await onSubmit();
      if (result?.fieldErrors && Object.keys(result.fieldErrors).length) {
        const idx = SECTIONS.findIndex((s) =>
          s.questions.some((q) => result.fieldErrors![q.id] || (q.otherKey && result.fieldErrors![q.otherKey])));
        setErrors(result.fieldErrors);
        if (idx >= 0 && idx !== step) { setDirection("back"); setStep(idx); }
      }
      if (result?.error) setSubmitError(result.error);
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  function focusFirstError() {
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>("[aria-invalid='true'], [role='alert']");
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA") el.focus({ preventScroll: true });
    });
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Progress */}
      <div className="mb-6 sm:mb-8">
        <div className="mb-2.5 flex items-center justify-between text-xs font-medium">
          <span className="text-brand">Langkah {step + 1} daripada {SECTIONS.length}</span>
          <span className="tabular-nums text-slate-500">{Math.round(progress)}% selesai</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/80" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label="Kemajuan borang">
          <div className="h-full rounded-full bg-gradient-to-r from-brand to-navy transition-[width] duration-500 ease-out" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-xl shadow-navy/[0.04] backdrop-blur sm:p-9">
        <div key={step} className={direction === "forward" ? "animate-slide-in-right" : "animate-slide-in-left"}>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Bahagian {section.step}</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-1.5 text-2xl font-bold tracking-tight text-navy outline-none sm:text-[28px]">
            {section.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">{section.description}</p>

          <div className="mt-8 space-y-9">
            {section.questions.map((q) => (
              <QuestionBlock key={q.id} q={q} answers={answers} errors={errors} set={set} toggle={toggle} onEnter={isLast ? submit : goNext} />
            ))}
          </div>
        </div>

        {submitError && (
          <div role="alert" className="mt-8 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 animate-fade-in">
            <AlertCircle className="mt-0.5 size-4.5 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">Penghantaran gagal</p>
              <p className="mt-0.5">{submitError} Jawapan anda masih tersimpan pada peranti ini.</p>
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="ghost" onClick={goBack} disabled={submitting}>
            <ArrowLeft className="size-4" aria-hidden /> {step === 0 ? "Kembali ke pengenalan" : "Sebelumnya"}
          </Button>
          {isLast ? (
            <Button variant="brand" onClick={submit} loading={submitting} className="sm:min-w-40">
              {submitting ? "Menghantar…" : <>Hantar <Send className="size-4" aria-hidden /></>}
            </Button>
          ) : (
            <Button onClick={goNext} className="sm:min-w-36">
              Seterusnya <ArrowRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function QuestionBlock({
  q, answers, errors, set, toggle, onEnter,
}: {
  q: Question; answers: Answers; errors: Errors;
  set: <K extends keyof Answers>(key: K, value: Answers[K]) => void;
  toggle: (q: Question, option: string) => void;
  onEnter: () => void;
}) {
  const value = answers[q.id];
  const error = errors[q.id];
  const otherSelected = q.otherOption && (Array.isArray(value) ? value.includes(q.otherOption) : value === q.otherOption);
  const columns = (q.options?.length ?? 0) > 5 && (q.options ?? []).every((o) => o.length < 34) ? 2 : 1;

  return (
    <fieldset>
      <legend id={`${q.id}-label`} className="w-full">
        <span className="flex items-start gap-3">
          <span className="mt-0.5 grid h-6 min-w-6 place-items-center rounded-md bg-navy px-1.5 text-[11px] font-bold text-white">
            {q.number}
          </span>
          <span className="text-[17px] font-semibold leading-snug text-navy">
            {q.label}
            {q.required
              ? <span className="ml-1 text-brand" aria-label="wajib">*</span>
              : <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 align-middle text-[11px] font-medium text-slate-500">Tidak wajib</span>}
          </span>
        </span>
        {q.helper && <span className="mt-1 block pl-9 text-sm text-slate-500">{q.helper}</span>}
      </legend>

      <div className="mt-4">
        {q.type === "short" && (
          <TextInput id={q.id} ariaLabel={q.label} value={value as string} onChange={(v) => set(q.id as keyof Answers, v as never)} placeholder={q.placeholder} error={error} maxLength={q.maxLength} onEnter={onEnter} />
        )}
        {q.type === "long" && (
          <TextArea id={q.id} value={value as string} onChange={(v) => set(q.id as keyof Answers, v as never)} placeholder={q.placeholder} error={error} maxLength={q.maxLength} />
        )}
        {(q.type === "single" || q.type === "multi") && (
          <ChoiceGroup
            name={q.id}
            options={q.options!}
            multiple={q.type === "multi"}
            value={value}
            columns={columns}
            error={error}
            onChange={(o) => (q.type === "multi" ? toggle(q, o) : set(q.id as keyof Answers, o as never))}
            renderAfter={(o) =>
              o === q.otherOption && otherSelected && q.otherKey ? (
                <div className={`animate-fade-up ${columns === 2 ? "sm:col-span-2" : ""}`}>
                  <TextInput
                    id={q.otherKey}
                    ariaLabel="Sila nyatakan"
                    autoFocus
                    value={answers[q.otherKey]}
                    onChange={(v) => set(q.otherKey!, v)}
                    placeholder={q.type === "single" ? "Sila nyatakan…" : "Ceritakan lebih lanjut (tidak wajib)…"}
                    error={errors[q.otherKey]}
                    maxLength={q.otherKey === "learning_purposes_other" ? 200 : 120}
                    onEnter={onEnter}
                  />
                  <FieldError id={`${q.otherKey}-error`} message={errors[q.otherKey]} />
                </div>
              ) : null
            }
          />
        )}
        <FieldError id={`${q.id}-error`} message={error} />
      </div>
    </fieldset>
  );
}
