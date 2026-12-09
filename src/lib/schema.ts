import { z } from "zod";
import {
  AI_TOOLS, CHALLENGES, DISCOVERY_SOURCES, EXPECTATIONS, EXPERIENCE_LEVELS,
  LEARNING_PURPOSES, NEVER_USED_AI, OCCUPATIONS, OTHER, OTHER_PURPOSE, USAGE_FREQUENCIES,
} from "./questions";

const text = (max: number) => z.string().trim().max(max, `Sila kurangkan kepada ${max} aksara atau kurang.`);
const required = (max: number, msg = "Ruangan ini wajib diisi.") => text(max).min(1, msg);
const multi = <T extends readonly [string, ...string[]]>(opts: T) =>
  z.array(z.enum(opts)).min(1, "Sila pilih sekurang-kurangnya satu jawapan.").max(opts.length)
    .refine((a) => new Set(a).size === a.length, "Terdapat pilihan berulang.");

export const submissionSchema = z
  .object({
    submission_id: z.uuid(),
    nickname: required(80, "Sila beritahu nama panggilan anda."),
    occupation: z.enum(OCCUPATIONS, { error: "Sila pilih satu jawapan." }),
    occupation_other: text(120).optional().default(""),
    discovery_source: z.enum(DISCOVERY_SOURCES, { error: "Sila pilih satu jawapan." }),
    discovery_source_other: text(120).optional().default(""),
    claude_experience: z.enum(EXPERIENCE_LEVELS, { error: "Sila pilih satu jawapan." }),
    ai_tools_used: multi(AI_TOOLS),
    ai_usage_frequency: z.enum(USAGE_FREQUENCIES, { error: "Sila pilih satu jawapan." }),
    learning_purposes: multi(LEARNING_PURPOSES),
    learning_purposes_other: text(200).optional().default(""),
    learning_goal: required(1500, "Sila kongsikan apa yang anda ingin capai."),
    current_challenge: z.enum(CHALLENGES, { error: "Sila pilih satu jawapan." }),
    class_expectations: multi(EXPECTATIONS),
    additional_questions: text(1500).optional().default(""),
    /** Honeypot: real users never see or fill this field. */
    website: z.string().max(0).optional().default(""),
  })
  .superRefine((d, ctx) => {
    if (d.occupation === OTHER && !d.occupation_other)
      ctx.addIssue({ code: "custom", path: ["occupation_other"], message: "Sila nyatakan pekerjaan anda." });
    if (d.discovery_source === OTHER && !d.discovery_source_other)
      ctx.addIssue({ code: "custom", path: ["discovery_source_other"], message: "Sila nyatakan di mana anda mendengar tentang Claude." });
    if (d.ai_tools_used.includes(NEVER_USED_AI) && d.ai_tools_used.length > 1)
      ctx.addIssue({ code: "custom", path: ["ai_tools_used"], message: `"${NEVER_USED_AI}" tidak boleh dipilih bersama alat lain.` });
  });

export type SubmissionInput = z.input<typeof submissionSchema>;
export type Submission = z.output<typeof submissionSchema>;

/** Maps a validated submission to the `participants` row. */
export function toRow(d: Submission) {
  const orNull = (s: string) => (s ? s : null);
  return {
    id: d.submission_id,
    nickname: d.nickname,
    occupation: d.occupation,
    occupation_other: d.occupation === OTHER ? d.occupation_other : null,
    discovery_source: d.discovery_source,
    discovery_source_other: d.discovery_source === OTHER ? d.discovery_source_other : null,
    claude_experience: d.claude_experience,
    ai_tools_used: d.ai_tools_used,
    ai_usage_frequency: d.ai_usage_frequency,
    learning_purposes: d.learning_purposes,
    learning_purposes_other: d.learning_purposes.includes(OTHER_PURPOSE) ? orNull(d.learning_purposes_other) : null,
    learning_goal: d.learning_goal,
    current_challenge: d.current_challenge,
    class_expectations: d.class_expectations,
    additional_questions: orNull(d.additional_questions),
  };
}

export interface Participant {
  id: string;
  nickname: string;
  occupation: string;
  occupation_other: string | null;
  discovery_source: string;
  discovery_source_other: string | null;
  claude_experience: string;
  ai_tools_used: string[];
  ai_usage_frequency: string;
  learning_purposes: string[];
  learning_purposes_other: string | null;
  learning_goal: string;
  current_challenge: string;
  class_expectations: string[];
  additional_questions: string | null;
  submitted_at: string;
}
