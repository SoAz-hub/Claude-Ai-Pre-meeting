"use client";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 flex items-center gap-1.5 text-sm font-medium text-rose-600 animate-fade-in">
      <span className="inline-block size-1.5 rounded-full bg-rose-500" aria-hidden />
      {message}
    </p>
  );
}

const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-navy placeholder:text-slate-400 shadow-sm transition-all duration-200 focus:outline-none focus:ring-4";
const inputState = (error?: string) =>
  error ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100" : "border-slate-200 hover:border-slate-300 focus:border-brand focus:ring-brand/15";

export function TextInput({
  id, value, onChange, placeholder, error, maxLength, autoFocus, onEnter, ariaLabel,
}: {
  id: string; value: string; onChange: (v: string) => void; placeholder?: string; error?: string;
  maxLength?: number; autoFocus?: boolean; onEnter?: () => void; ariaLabel?: string;
}) {
  return (
    <input
      id={id}
      type="text"
      value={value}
      autoFocus={autoFocus}
      maxLength={maxLength}
      placeholder={placeholder}
      aria-label={ariaLabel}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onEnter) { e.preventDefault(); onEnter(); }
      }}
      className={`${inputBase} ${inputState(error)}`}
    />
  );
}

export function TextArea({
  id, value, onChange, placeholder, error, maxLength,
}: { id: string; value: string; onChange: (v: string) => void; placeholder?: string; error?: string; maxLength?: number }) {
  return (
    <div className="relative">
      <textarea
        id={id}
        rows={5}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputBase} ${inputState(error)} resize-y min-h-32 pb-8 leading-relaxed`}
      />
      {maxLength && (
        <span className="pointer-events-none absolute bottom-3 right-4 text-xs tabular-nums text-slate-400">
          {value.length}/{maxLength}
        </span>
      )}
    </div>
  );
}

export function ChoiceGroup({
  name, options, multiple, value, onChange, error, columns = 1, renderAfter,
}: {
  name: string; options: readonly string[]; multiple?: boolean; value: string | string[];
  onChange: (option: string) => void; error?: string; columns?: 1 | 2; renderAfter?: (option: string) => ReactNode;
}) {
  const isSelected = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o);
  return (
    <div
      role={multiple ? "group" : "radiogroup"}
      aria-labelledby={`${name}-label`}
      aria-describedby={error ? `${name}-error` : undefined}
      className={`grid gap-2.5 ${columns === 2 ? "sm:grid-cols-2" : ""}`}
    >
      {options.map((option, i) => {
        const selected = isSelected(option);
        return (
          <div key={option} className="contents">
            <label
              style={{ animationDelay: `${i * 30}ms` }}
              className={`group relative flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-[15px] transition-all duration-200 animate-fade-up has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/20 ${
                selected
                  ? "border-brand bg-brand-50 text-navy shadow-sm shadow-brand/10"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/70"
              }`}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={option}
                checked={selected}
                onChange={() => onChange(option)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={`grid size-5 shrink-0 place-items-center border-2 transition-all duration-200 ${
                  multiple ? "rounded-md" : "rounded-full"
                } ${selected ? "border-brand bg-brand" : "border-slate-300 bg-white group-hover:border-slate-400"}`}
              >
                {selected && (multiple
                  ? <Check className="size-3.5 text-white animate-pop" strokeWidth={3} />
                  : <span className="size-2 rounded-full bg-white animate-pop" />)}
              </span>
              <span className={selected ? "font-medium" : ""}>{option}</span>
            </label>
            {renderAfter?.(option)}
          </div>
        );
      })}
    </div>
  );
}
