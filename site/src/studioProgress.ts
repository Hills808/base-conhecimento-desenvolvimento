import { guidedIds } from './data/guidedCourse';
import { isRecord, mapValues, readStored, validDate, writeStored } from './studyStorage';

export const studioKey = 'curva-aberta-studio-v1';
export const studioEvent = 'curva-aberta-studio-change';
export const codeLimit = 8000;
export const inputLimit = 2000;
export type StudioDraft = { code: string; input: string; completedAt?: string };
export type StudioProgress = { lastLesson?: string; lessons: Record<string, StudioDraft> };

export function parseStudio(raw: unknown): StudioProgress {
  if (!isRecord(raw)) return { lessons: {} };
  const lessons = mapValues<StudioDraft>(raw.lessons, id => guidedIds.includes(id), item => {
    if (!isRecord(item) || typeof item.code !== 'string' || item.code.length > codeLimit
      || typeof item.input !== 'string' || item.input.length > inputLimit) return;
    return { code: item.code, input: item.input, ...(validDate(item.completedAt) ? { completedAt: item.completedAt } : {}) };
  });
  return { lessons, ...(guidedIds.includes(raw.lastLesson) && lessons[raw.lastLesson] ? { lastLesson: raw.lastLesson } : {}) };
}

export const readStudio = () => parseStudio(readStored(studioKey));

export function saveStudio(id: string, draft: StudioDraft, passed = false) {
  if (!guidedIds.includes(id) || draft.code.length > codeLimit || draft.input.length > inputLimit) return false;
  const { lessons } = readStudio();
  // Editing a program after solving its challenge does not erase that achievement.
  // A completion marker comes only from a verified run or validated storage.
  const completedAt = lessons[id]?.completedAt ?? (passed ? new Date().toISOString() : undefined);
  lessons[id] = { code: draft.code, input: draft.input, ...(completedAt ? { completedAt } : {}) };
  return writeStored(studioKey, { lessons, lastLesson: id }, studioEvent);
}
