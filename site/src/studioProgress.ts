import { getGuidedLesson, setupLesson, guidedIds } from './data/guidedCourse';
import { studioChallenges } from './data/studioChallenges';
import { isRecord, mapValues, readStored, validDate, writeStored } from './studyStorage';

export const studioKey = 'curva-aberta-studio-v1';
export const studioEvent = 'curva-aberta-studio-change';
export const codeLimit = 8000;
export const inputLimit = 2000;
export type StudioDraft = { code: string; input: string; completedAt?: string };
export type StudioLesson = StudioDraft & { challengeUntouched?: true; freeDraft?: StudioDraft; approved?: StudioDraft & { completedAt: string } };
export type StudioProgress = { lastLesson?: string; lessons: Record<string, StudioLesson> };

function parseDraft(item: unknown): StudioDraft | undefined {
  if (!isRecord(item) || typeof item.code !== 'string' || item.code.length > codeLimit
    || typeof item.input !== 'string' || item.input.length > inputLimit) return;
  return { code: item.code, input: item.input };
}
export function parseStudio(raw: unknown): StudioProgress {
  if (!isRecord(raw)) return { lessons: {} };
  const lessons = mapValues<StudioLesson>(raw.lessons, id => guidedIds.includes(id), item => {
    const draft = parseDraft(item);
    if (!draft || !isRecord(item)) return;
    const freeDraft = parseDraft(item.freeDraft);
    const approved = parseDraft(item.approved);
    return { ...draft, ...(validDate(item.completedAt) ? { completedAt: item.completedAt } : {}),
      ...(freeDraft ? { freeDraft } : {}),
      ...(item.challengeUntouched === true && freeDraft && !approved && !item.completedAt ? { challengeUntouched: true as const } : {}),
      ...(approved && isRecord(item.approved) && validDate(item.approved.completedAt)
        ? { approved: { ...approved, completedAt: item.approved.completedAt } } : {}) };
  });
  return { lessons, ...(guidedIds.includes(raw.lastLesson) && lessons[raw.lastLesson] ? { lastLesson: raw.lastLesson } : {}) };
}
export const readStudio = () => parseStudio(readStored(studioKey));

// The legacy code/input fields remain the challenge draft. A legacy completion
// date is history only: it cannot prove that the accompanying code passed.
export function saveStudio(id: string, draft: StudioDraft, passed = false, mode: 'challenge' | 'free' = 'challenge') {
  if (!guidedIds.includes(id) || !parseDraft(draft)) return false;
  const { lessons } = readStudio();
  const previous = lessons[id];
  const clean = { code: draft.code, input: draft.input };
  if (mode === 'free') {
    const lesson = getGuidedLesson(id);
    lessons[id] = { ...(previous ?? { code: studioChallenges[id]?.starterCode ?? (lesson ?? setupLesson).code, input: lesson?.input ?? '', challengeUntouched: true }), freeDraft: clean };
  } else {
    const at = passed ? new Date().toISOString() : undefined;
    lessons[id] = { ...previous, ...clean,
      ...(previous?.completedAt || at ? { completedAt: previous?.completedAt ?? at } : {}),
      ...(at ? { approved: { ...clean, completedAt: at } } : {}) };
    delete lessons[id].challengeUntouched;
  }
  return writeStored(studioKey, { lessons, lastLesson: id }, studioEvent);
}
