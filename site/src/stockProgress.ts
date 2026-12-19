import { isRecord, readStored, validDate, writeStored } from './studyStorage';
import { billingKey, expectedFor, recentCases, type PersonalCase } from './personalCases';

export const stockKey = 'curva-aberta-estoque-v1';
export type StockProgress = { code?: string; approved?: { code: string; at: string }; cases?: PersonalCase[] };
const validCode = (code: unknown): code is string => typeof code === 'string' && code.length <= 8000;

export function parseStock(value: unknown, key = stockKey): StockProgress {
  if (!isRecord(value)) return {};
  const approved = value.approved;
  const cases = Array.isArray(value.cases) ? recentCases([], value.cases.filter(c => isRecord(c) && typeof c.input === 'string'
    && c.input === c.input.trim() && !c.input.includes('\r')
    && expectedFor(c.input,key === billingKey) && typeof c.prediction === 'string' && c.prediction.trim() && c.prediction.length <= 160)
    .map(c => ({ input:c.input, prediction:c.prediction }))) : [];
  return { ...(validCode(value.code) ? { code:value.code } : {}), ...(cases.length ? { cases } : {}),
    ...(validCode(value.code) && isRecord(approved) && validCode(approved.code) && approved.code.trim() && validDate(approved.at)
    ? { approved: { code: approved.code, at: approved.at } } : {}) };
}
export const readStock = (key = stockKey) => parseStock(readStored(key), key);
export function mergeStock(first: unknown, preferred: unknown, key = stockKey) {
  const a = parseStock(first,key), b = parseStock(preferred,key);
  const cases = recentCases(a.cases,b.cases);
  const approved = [a.approved, b.approved].filter(x => x !== undefined)
    .sort((x,y) => Date.parse(y.at) - Date.parse(x.at))[0];
  return { ...a, ...b, ...(cases.length ? { cases } : {}), ...(approved ? { approved } : {}) };
}
export function saveStock(code: string, passed = false, key = stockKey) {
  if (!validCode(code)) return false;
  return writeStored(key, { ...readStock(key), code, ...(passed ? { approved: { code, at: new Date().toISOString() } } : {}) });
}
export function saveCase(key: string, item: PersonalCase) {
  const old = readStock(key);
  return writeStored(key, { ...old, cases: recentCases(old.cases,[item]) });
}
