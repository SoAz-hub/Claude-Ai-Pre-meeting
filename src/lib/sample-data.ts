import type { Participant } from "./schema";
import {
  AI_TOOLS, CHALLENGES, DISCOVERY_SOURCES, EXPECTATIONS, EXPERIENCE_LEVELS,
  LEARNING_PURPOSES, NEVER_USED_AI, OCCUPATIONS, OTHER, USAGE_FREQUENCIES,
} from "./questions";

// Deterministic PRNG so demo data is stable between renders.
function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

const NAMES = ["Aisyah", "Budi", "Citra", "Dimas", "Eka", "Farah", "Gilang", "Hana", "Irfan", "Jihan", "Kevin", "Laila", "Malik", "Nadia", "Omar", "Putri", "Rizky", "Sari", "Taufik", "Umi", "Vina", "Wahyu", "Yusuf", "Zahra", "Adit", "Bella", "Cahya", "Dewi", "Fajar", "Gita", "Hadi", "Indah", "Joko", "Kirana", "Lutfi", "Maya", "Nanda", "Oki", "Rani", "Sinta", "Tomi", "Wulan"];
const GOALS = [
  "I want to build my own website using Claude Code.",
  "Use Claude to speed up writing reports and emails at work.",
  "Create content for my small business social media.",
  "Learn to automate repetitive spreadsheet tasks.",
  "Prepare better teaching materials for my students.",
  "Build a simple AI chatbot for my online shop.",
  "Understand prompting well enough to get reliable answers.",
  "Get a job in tech by learning to code with AI.",
];
const EXTRA = ["How do Claude Projects work?", "Please cover Claude Code setup on Windows.", "", "", "Tips for long documents.", ""];

export function generateSampleParticipants(count = 46): Participant[] {
  const r = rng(42);
  const pick = <T,>(a: readonly T[], skew = 1) => a[Math.floor(Math.pow(r(), skew) * a.length)];
  const some = <T,>(a: readonly T[], max: number) => {
    const n = 1 + Math.floor(r() * max);
    return Array.from(new Set(Array.from({ length: n }, () => pick(a, 1.4))));
  };
  const now = Date.UTC(2026, 11, 9, 10, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const occupation = pick(OCCUPATIONS, 1.2);
    const discovery = pick(DISCOVERY_SOURCES, 1.5);
    const tools = r() < 0.08 ? [NEVER_USED_AI] : some(AI_TOOLS.filter((t) => t !== NEVER_USED_AI), 4);
    const purposes = some(LEARNING_PURPOSES.slice(0, 9), 3);
    return {
      id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
      nickname: NAMES[i % NAMES.length] + (i >= NAMES.length ? ` ${i}` : ""),
      occupation,
      occupation_other: occupation === OTHER ? "Penyelidik" : null,
      discovery_source: discovery,
      discovery_source_other: discovery === OTHER ? "LinkedIn" : null,
      claude_experience: pick(EXPERIENCE_LEVELS, 1.3),
      ai_tools_used: tools,
      ai_usage_frequency: tools[0] === NEVER_USED_AI ? "Never" : pick(USAGE_FREQUENCIES.slice(0, 4), 1.2),
      learning_purposes: purposes,
      learning_purposes_other: null,
      learning_goal: pick(GOALS),
      current_challenge: pick(CHALLENGES, 1.3),
      class_expectations: some(EXPECTATIONS, 4),
      additional_questions: pick(EXTRA) || null,
      submitted_at: new Date(now - Math.floor(r() * 3 * 24 * 3600 * 1000)).toISOString(),
    };
  }).sort((a, b) => b.submitted_at.localeCompare(a.submitted_at));
}
