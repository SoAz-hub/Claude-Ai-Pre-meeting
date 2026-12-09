import type { FieldKey, Question, Section } from "@/lib/questions";
import { NEVER_USED_AI } from "@/lib/questions";

export interface Answers {
  nickname: string;
  occupation: string;
  occupation_other: string;
  discovery_source: string;
  discovery_source_other: string;
  claude_experience: string;
  ai_tools_used: string[];
  ai_usage_frequency: string;
  learning_purposes: string[];
  learning_purposes_other: string;
  learning_goal: string;
  current_challenge: string;
  class_expectations: string[];
  additional_questions: string;
}

export type Errors = Partial<Record<keyof Answers, string>>;

export const EMPTY_ANSWERS: Answers = {
  nickname: "", occupation: "", occupation_other: "", discovery_source: "", discovery_source_other: "",
  claude_experience: "", ai_tools_used: [], ai_usage_frequency: "", learning_purposes: [],
  learning_purposes_other: "", learning_goal: "", current_challenge: "", class_expectations: [],
  additional_questions: "",
};

function validateQuestion(q: Question, a: Answers): Errors {
  const errors: Errors = {};
  const value = a[q.id as FieldKey];
  if (Array.isArray(value)) {
    if (q.required && value.length === 0) errors[q.id] = "Sila pilih sekurang-kurangnya satu jawapan.";
    if (q.exclusiveOption && value.includes(NEVER_USED_AI) && value.length > 1)
      errors[q.id] = `"${q.exclusiveOption}" tidak boleh dipilih bersama alat lain.`;
  } else {
    const v = value.trim();
    if (q.required && !v) errors[q.id] = q.type === "single" ? "Sila pilih satu jawapan." : "Ruangan ini wajib diisi.";
    if (q.maxLength && v.length > q.maxLength) errors[q.id] = `Sila kurangkan kepada ${q.maxLength} aksara atau kurang.`;
  }
  if (q.otherKey && q.otherOption) {
    const selected = Array.isArray(value) ? value.includes(q.otherOption) : value === q.otherOption;
    // Free-text "Other" is required for single-choice questions, optional for multi-choice.
    if (selected && q.type === "single" && !a[q.otherKey].trim()) errors[q.otherKey] = "Sila nyatakan.";
  }
  return errors;
}

export function validateSection(section: Section, a: Answers): Errors {
  return section.questions.reduce<Errors>((acc, q) => ({ ...acc, ...validateQuestion(q, a) }), {});
}
