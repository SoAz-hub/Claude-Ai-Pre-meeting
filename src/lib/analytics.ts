import { OTHER } from "./questions";
import type { Participant } from "./schema";

export interface Count { label: string; count: number; pct: number }

/**
 * Counts how often each option appears. `options` fixes the order of known
 * options; unknown values are appended. For multi-select fields the
 * percentage is relative to respondents, so bars can sum to more than 100%.
 */
export function countBy(
  rows: Participant[],
  get: (p: Participant) => string | string[] | null,
  options: readonly string[] = [],
  { sort = true }: { sort?: boolean } = {},
): Count[] {
  const map = new Map<string, number>(options.map((o) => [o, 0]));
  for (const p of rows) {
    const v = get(p);
    for (const item of Array.isArray(v) ? v : v ? [v] : []) map.set(item, (map.get(item) ?? 0) + 1);
  }
  const total = rows.length || 1;
  const out = [...map.entries()].map(([label, count]) => ({ label, count, pct: (count / total) * 100 }));
  return sort ? out.sort((a, b) => b.count - a.count) : out;
}

export function displayOccupation(p: Participant) {
  return p.occupation === OTHER && p.occupation_other ? `${OTHER}: ${p.occupation_other}` : p.occupation;
}

export function displaySource(p: Participant) {
  return p.discovery_source === OTHER && p.discovery_source_other ? `${OTHER}: ${p.discovery_source_other}` : p.discovery_source;
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}
