import { requests } from './data/guidedRequests';
import contract from '../public/lab/api/openapi.json';
import { cases, type Case } from './data/deskCases';
import { isRecord, readStored, validDate, writeStored } from './studyStorage';

export const deskKey = 'curva-aberta-plantao-v1';
export const deskEvent = 'curva-aberta-plantao-change';
export const firstNoteKey = 'curva-aberta-api-primeira-consulta';
export const version = contract.info.version;
export const operation = contract.paths['/chamados'].get;
const tickets = operation.responses['200'].content['application/json'].examples.todos.value;
const params = operation.parameters;
export const pathLimit = 170;

// A deliberately small GET simulator. It never resolves an address or makes a network request.
export function simulate(input: string) {
  const path = input.trim();
  if (path.length > pathLimit || !/^\/chamados(?:\?[a-zA-Z][\w-]*=[\w-]*(?:&[a-zA-Z][\w-]*=[\w-]*)*)?$/.test(path)) {
    return { problem: 'Use /chamados e pares nome=valor separados por &. Exemplo: /chamados?status=aberto. Use apenas dados fictícios, sem endereço de servidor.' } as const;
  }
  const q = new URLSearchParams(path.split('?')[1] || '');
  const keys = [...q.keys()];
  if (keys.some(key => !['status', 'categoria', 'prioridade'].includes(key))) {
    return { problem: 'A bancada aceita os nomes status, categoria e prioridade para estes casos. Confira a grafia. Nenhum pedido foi enviado.' } as const;
  }
  if (new Set(keys).size !== keys.length) return { problem: 'Use cada nome só uma vez. O simulador não cobre parâmetros repetidos.' } as const;
  q.sort();
  const fingerprint = q.toString();
  for (const p of params) {
    const value = q.get(p.name);
    if (value !== null && !p.schema.enum.includes(value)) {
      const erro = 'Use ' + p.schema.enum.join(' ou ') + ' em ' + p.name + '.';
      return { path, fingerprint, status: 400, body: { erro } } as const;
    }
  }
  const body = tickets.filter(t => (!q.has('status') || t.status === q.get('status')) &&
    (!q.has('categoria') || t.categoria === q.get('categoria')));
  return { path, fingerprint, status: 200, body } as const;
}
export type Result = Exclude<ReturnType<typeof simulate>, { problem: string }>;
export function resultFor(path: string): Result {
  const result = simulate(path);
  if ('problem' in result) throw new Error(result.problem);
  return result;
}

export type RecordData = {
  prediction: number | null;
  input: string;
  history: string[];
  review: number | null;
  note: string;
  completedAt?: string;
};
export type Desk = { filtersChecked?: true; requests?: string[]; firstNote?: string; firstPredictionChecked?: boolean; last?: string; records: Record<string, RecordData> };
export const fresh = (c: Case): RecordData => ({
  prediction: null, input: c.id === 'prioridade' ? '/chamados' : c.pair[0], history: [], review: null, note: '',
});

export function evidence(c: Case, record: RecordData) {
  const runs = record.history.map(resultFor);
  return c.pair.map(target => runs.find(run => run.fingerprint === resultFor(target).fingerprint));
}
export function canFinish(c: Case, record: RecordData) {
  return record.prediction !== null && evidence(c, record).every(Boolean)
    && record.review === c.answer && Boolean(record.note.trim());
}
export function remember(c: Case, record: RecordData, run: Result): RecordData {
  const pinned = c.pair.map(path => resultFor(path).fingerprint);
  const seen = new Set<string>();
  let extras = 0;
  const history = [run.path, ...record.history].filter(path => {
    const key = resultFor(path).fingerprint;
    if (seen.has(key)) return false;
    seen.add(key);
    return pinned.includes(key) || ++extras <= 8;
  });
  return { ...record, input: run.path, history };
}
export function suggestedCase(desk: Desk) {
  return cases.find(c => c.id === desk.last && !desk.records[c.id]?.completedAt)
    ?? cases.find(c => !desk.records[c.id]?.completedAt) ?? cases[cases.length - 1];
}
const validIndex = (i: unknown, max: number) => i === null || (typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < max);
function isAttempt(c: Case, raw: unknown): raw is RecordData {
  if (!isRecord(raw) || !validIndex(raw.prediction, c.options.length) || !validIndex(raw.review, c.transfer.length)
    || typeof raw.input !== 'string' || raw.input.length > pathLimit || typeof raw.note !== 'string' || raw.note.length > 3000
    || !Array.isArray(raw.history) || raw.history.length > 10 || raw.history.some(p => typeof p !== 'string' || !simulate(p).status)
    || (raw.history.length && raw.prediction === null)
    || Object.keys(raw).some(key => !['prediction','input','history','review','note','completedAt'].includes(key))) return false;
  const ids = raw.history.map(path => resultFor(path).fingerprint);
  if (new Set(ids).size !== ids.length) return false;
  const record = raw as RecordData;
  if (record.review !== null && !evidence(c, record).every(Boolean)) return false;
  return !Object.hasOwn(raw, 'completedAt') || (validDate(raw.completedAt) && canFinish(c, record));
}

// Imports use strict validation. A malformed case cannot silently replace a local investigation.
export function parseDesk(value: unknown, strict = false): Desk {
  const desk: Desk = { records: {} };
  const invalid = () => { if (strict) throw new Error('Há registros inválidos no plantão de APIs. Confira o backup.'); };
  if (!isRecord(value) || !isRecord(value.records)) { invalid(); return desk; }
  if (Object.keys(value).some(k => !['firstNote','firstPredictionChecked','last','records','requests','filtersChecked'].includes(k))) invalid();
  if (typeof value.firstPredictionChecked === 'boolean') desk.firstPredictionChecked = value.firstPredictionChecked;
  else if (Object.hasOwn(value, 'firstPredictionChecked')) invalid();
  if (value.filtersChecked === true) desk.filtersChecked = true;
  else if (Object.hasOwn(value, 'filtersChecked')) invalid();
  if (Object.hasOwn(value, 'requests')) {
    const ids = value.requests;
    if (Array.isArray(ids) && new Set(ids).size === ids.length && ids.every(id => requests.some(task => task.id === id))) desk.requests = ids;
    else invalid();
  }
  if (typeof value.firstNote === 'string' && value.firstNote.length <= 2400) desk.firstNote = value.firstNote;
  else if (Object.hasOwn(value, 'firstNote')) invalid();
  for (const [key, item] of Object.entries(value.records)) {
    const c = cases.find(entry => entry.id === key);
    if (c && isAttempt(c, item)) desk.records[key] = item;
    else invalid();
  }
  if (typeof value.last === 'string' && Object.hasOwn(desk.records, value.last)) desk.last = value.last;
  else if (Object.hasOwn(value, 'last')) invalid();
  return desk;
}
export function readDesk(): Desk {
  const desk = parseDesk(readStored(deskKey));
  if (desk.firstNote === undefined) {
    try {
      const legacy = localStorage.getItem(firstNoteKey);
      if (legacy !== null) desk.firstNote = legacy.slice(0, 2400);
    } catch { /* The initial note can still be kept in memory. */ }
  }
  return desk;
}
export function writeDesk(value: Desk) {
  // Keep the memory fallback identical to JSON after reopening a finished case.
  const records = Object.fromEntries(Object.entries(value.records).map(([id, entry]) => {
    const { completedAt, ...draft } = entry;
    return [id, completedAt === undefined ? draft : entry];
  }));
  return writeStored(deskKey, { ...value, records }, deskEvent);
}

export function mergeDesk(current: unknown, incoming: unknown, preferIncoming: boolean) {
  const a = parseDesk(preferIncoming ? current : incoming);
  const b = parseDesk(preferIncoming ? incoming : current);
  const merged = { ...a, ...b, records: { ...a.records, ...b.records } };
  if (a.requests || b.requests) merged.requests = [...new Set([...(a.requests ?? []), ...(b.requests ?? [])])];
  if (a.firstPredictionChecked || b.firstPredictionChecked) merged.firstPredictionChecked = true;
  else if ([a, b].some(d => d.firstPredictionChecked === undefined && d.firstNote?.trim()))
    delete merged.firstPredictionChecked;
  if (!b.firstNote?.trim() && a.firstNote?.trim()) merged.firstNote = a.firstNote;
  return merged;
}
