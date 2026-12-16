import { guidedIds } from './data/guidedCourse';
import { requests } from './data/guidedRequests';
import { cases } from './data/deskCases';
import { assignments } from './professionalLab';
import { isRecord, readStored, validDate, writeStored } from './studyStorage';

export const planKey = 'curva-aberta-plano-v1';
export const planEvent = 'curva-aberta-plano-change';
export const budgets = [10, 25, 45] as const;
export type Budget = typeof budgets[number];
export type Focus = 'csharp' | 'apis';
export const duration = {
  panel: 5, lesson: 10, explain: 5, studio: 10, review: 5, reinforce: 5,
  note: 10, filters: 5, request: 5, contract: 5, queries: 10, analysis: 5, report: 10, investigation: 10,
};
export type Kind = keyof typeof duration;
export type Item = { kind: Kind; id: string; previous?: string };
export function minutesFor({kind, id}: Item) {
  if (kind === 'investigation') return cases.find(c => c.id === id)?.minutes ?? 10;
  if (kind === 'lesson' && id === 'I01') return 5;
  return duration[kind];
}
export type Plan = { day: string; minutes: Budget; focus: Focus; items: Item[] };
export function localDay(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

function allowed(kind: Kind, id: string, focus: Focus) {
  if (focus === 'csharp') {
    return kind === 'panel' ? id === 'I01' :
      ['lesson', 'explain', 'studio', 'review', 'reinforce'].includes(kind) && guidedIds.includes(id);
  }
  if (kind === 'note') return id === 'inicio';
  if (kind === 'filters') return id === 'consultar';
  if (kind === 'request') return requests.some(r => r.id === id);
  if (kind === 'investigation') return cases.some(c => c.id === id);
  return ['contract', 'queries', 'analysis', 'report'].includes(kind) && assignments.some(a => a.id === id);
}

// Store lesson IDs only. Links, labels and completion are always derived locally.
export function parsePlan(raw: unknown): Plan {
  const fallback: Plan = { day: '', minutes: 25, focus: 'csharp', items: [] };
  if (!isRecord(raw) || !budgets.includes(raw.minutes) || !['csharp','apis'].includes(raw.focus)
    || !validDate(raw.day) || !/^\d{4}-\d\d-\d\d$/.test(raw.day) || new Date(raw.day).toISOString().slice(0,10) !== raw.day
    || !Array.isArray(raw.items) || raw.items.length > 9) return fallback;
  const items: Item[] = [];
  let time = 0;
  for (const row of raw.items) {
    if (!isRecord(row) || typeof row.id !== 'string' || typeof row.kind !== 'string'
      || !Object.hasOwn(duration, row.kind) || !allowed(row.kind as Kind, row.id, raw.focus)
      || items.some(t => t.kind === row.kind && t.id === row.id)) return fallback;
    const kind = row.kind as Kind;
    time += minutesFor({kind, id: row.id});
    if (time > raw.minutes || (row.previous !== undefined && !validDate(row.previous))) return fallback;
    items.push({ kind, id: row.id, ...(row.previous ? { previous: row.previous } : {}) });
  }
  return { day: raw.day, minutes: raw.minutes, focus: raw.focus, items };
}
export const readPlan = () => parsePlan(readStored(planKey));
export const savePlan = (plan: Plan) => writeStored(planKey, parsePlan(plan), planEvent);
