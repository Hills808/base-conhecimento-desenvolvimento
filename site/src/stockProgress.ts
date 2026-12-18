import { isRecord, readStored, validDate, writeStored } from './studyStorage';

export const stockKey = 'curva-aberta-estoque-v1';
export type StockProgress = { code?: string; approved?: { code: string; at: string } };
const validCode = (code: unknown): code is string => typeof code === 'string' && code.length <= 8000;

export function parseStock(value: unknown): StockProgress {
  if (!isRecord(value) || !validCode(value.code)) return {};
  const approved = value.approved;
  return { code: value.code, ...(isRecord(approved) && validCode(approved.code) && approved.code.trim() && validDate(approved.at)
    ? { approved: { code: approved.code, at: approved.at } } : {}) };
}
export const readStock = () => parseStock(readStored(stockKey));
export function mergeStock(first: unknown, preferred: unknown) {
  const a = parseStock(first), b = parseStock(preferred);
  const approved = [a.approved, b.approved].filter(x => x !== undefined)
    .sort((x,y) => Date.parse(y.at) - Date.parse(x.at))[0];
  return { ...a, ...b, ...(approved ? { approved } : {}) };
}
export function saveStock(code: string, passed = false) {
  if (!validCode(code)) return false;
  return writeStored(stockKey, { ...readStock(), code, ...(passed ? { approved: { code, at: new Date().toISOString() } } : {}) });
}
