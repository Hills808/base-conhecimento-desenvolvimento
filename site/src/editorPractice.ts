import { isRecord, mapValues, readStored, writeStored } from './studyStorage';
import { guidedIds } from './data/guidedCourse';

export type EditorPractice = {
  signal: string;
  kind: 'compiler' | 'output';
  diagnostic: string;
  variant: number;
  text: string;
  help: number;
  attempts: number;
  counts?: Record<string, number>;
  solvedAt?: string;
  solo?: boolean;
  updatedAt: string;
  proof?: { kind: 'compiler' | 'output'; variant: number; at: string; solo: boolean };
};
export type PracticeMap = Record<string, EditorPractice>;
export const practiceStorageKey = 'curva-aberta-editor-practice-v1';
export const practiceEvent = 'curva-aberta-editor-practice-change';

const validId = (id: string) => guidedIds.some(guidedId => guidedId === id);
const kindIsValid = (kind: unknown): kind is EditorPractice['kind'] => kind === 'compiler' || kind === 'output';
const variantIsValid = (variant: unknown) => variant === 0 || variant === 1;
const countIsValid = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
// An anonymous component per tab keeps independent increments when two backups
// share a starting point. No device identifier or program text is collected.
let session: string | undefined;
const total = (counts: Record<string, number>) => Object.values(counts).reduce((n, value) => n + value, 0);
// Accept UTC ISO timestamps, with or without milliseconds; reject impossible dates.
const isoDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === (value.includes('.') ? value : value.replace('Z', '.000Z'));
};
const diagnosticIsValid = (value: unknown): value is string => typeof value === 'string' && /^(?:CS\d{4})?$/.test(value);

function parseEntry(value: unknown): EditorPractice | undefined {
  if (!isRecord(value) || !isoDate(value.signal) || !isoDate(value.updatedAt)
    || !kindIsValid(value.kind) || !diagnosticIsValid(value.diagnostic)
    || !variantIsValid(value.variant) || typeof value.text !== 'string'
    || !countIsValid(value.help) || value.help > 2 || !countIsValid(value.attempts)
    || (value.kind === 'output' && value.diagnostic !== '')) return undefined;
  const entry: EditorPractice = {
    signal: value.signal, kind: value.kind, diagnostic: value.diagnostic,
    variant: value.variant, text: value.text.slice(0, 1500), help: value.help,
    attempts: value.attempts, updatedAt: value.updatedAt,
  };
  if (isRecord(value.counts) && Object.entries(value.counts).every(([id, count]) =>
    /^[a-f0-9]{32}$/.test(id) && countIsValid(count) && count > 0) && total(value.counts) <= entry.attempts)
    entry.counts = { ...value.counts };
  if (isoDate(value.solvedAt) && value.solo === (value.help === 0) && value.attempts > 0) {
    entry.solvedAt = value.solvedAt; entry.solo = value.solo;
  }
  const proof = value.proof;
  if (isRecord(proof) && kindIsValid(proof.kind) && variantIsValid(proof.variant)
    && isoDate(proof.at) && typeof proof.solo === 'boolean' && value.attempts > 0
    && (proof.at !== value.solvedAt || (proof.solo === entry.solo && proof.kind === entry.kind && proof.variant === entry.variant))) {
    entry.proof = { kind: proof.kind, variant: proof.variant, at: proof.at, solo: proof.solo };
  }
  return entry;
}

export function parsePractices(raw: unknown): PracticeMap {
  return mapValues(raw, validId, parseEntry);
}
export function readPractices(): PracticeMap {
  return parsePractices(readStored(practiceStorageKey));
}

// Proof records the latest success, including when help was used.
function bestProof(first: EditorPractice['proof'], preferred: EditorPractice['proof']): EditorPractice['proof'] {
  if (!first) return preferred;
  if (!preferred) return first;
  return Date.parse(first.at) > Date.parse(preferred.at) ? first : preferred;
}

export function mergePractices(first: unknown, preferred: unknown): PracticeMap {
  const result = parsePractices(first);
  for (const [id, incoming] of Object.entries(parsePractices(preferred))) {
    const previous = result[id];
    if (!previous) { result[id] = incoming; continue; }
    // Latest draft wins, with preferred winning ties.
    const latest = Date.parse(previous.updatedAt) > Date.parse(incoming.updatedAt) ? previous : incoming;
    const proof = bestProof(previous.proof, incoming.proof);
    const counts = { ...previous.counts };
    for (const [key, count] of Object.entries(incoming.counts ?? {})) counts[key] = Math.max(counts[key] ?? 0, count);
    result[id] = { ...latest, attempts: Math.max(previous.attempts, incoming.attempts, total(counts)),
      ...(Object.keys(counts).length ? { counts } : {}),
      ...(proof ? { proof: { ...proof } } : {}) };
  }
  return result;
}

export function savePractice(id: string, entry: EditorPractice): boolean {
  const parsed = parsePractices({ [id]: entry });
  if (!Object.hasOwn(parsed, id)) return false;
  return writeStored(practiceStorageKey, mergePractices(readPractices(), parsed), practiceEvent);
}

export function startPractice(previous: EditorPractice | undefined, signal: string,
  kind: 'compiler' | 'output', diagnostic: string): EditorPractice {
  if (!isoDate(signal) || !kindIsValid(kind) || !diagnosticIsValid(diagnostic)) {
    throw new TypeError('Treino exige signal ISO UTC, kind válido e diagnostic CS0000 ou vazio.');
  }
  const old = parseEntry(previous);
  return { signal, kind, diagnostic, variant: old ? 1 - old.variant : 0, ...(old?.counts ? { counts: old.counts } : {}),
    text: '', help: 0, attempts: old?.attempts ?? 0, updatedAt: new Date().toISOString(),
    ...(old?.proof ? { proof: { ...old.proof } } : {}) };
}

export function checkedPractice(entry: EditorPractice, correct: boolean): EditorPractice {
  const parsed = parseEntry(entry);
  if (!parsed) throw new TypeError('Treino inválido.');
  const now = new Date().toISOString();
  session ??= Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
  const counts = { ...parsed.counts, [session]: (parsed.counts?.[session] ?? 0) + 1 };
  const next = { ...parsed, counts, attempts: Math.min(Number.MAX_SAFE_INTEGER, parsed.attempts + 1), updatedAt: now };
  if (correct) {
    next.solvedAt = now; next.solo = parsed.help === 0;
    next.proof = { kind: parsed.kind, variant: parsed.variant, at: now, solo: next.solo };
  }
  return next;
}
