import { getGuidedLesson, setupLesson, guidedIds } from './data/guidedCourse';
import { studioChallenges } from './data/studioChallenges';
import { isRecord, mapValues, readStored, validDate, writeStored } from './studyStorage';

export const studioKey = 'curva-aberta-studio-v1';
export const studioEvent = 'curva-aberta-studio-change';
export const codeLimit = 8000;
export const inputLimit = 2000;
export type StudioDraft = { code: string; input: string; completedAt?: string };
export type Difficulty = { kind: 'compiler' | 'output'; count: number; signature: number; at: string; diagnostic?: string };
export type StudioLesson = StudioDraft & { difficulty?: Difficulty; challengeUntouched?: true; freeDraft?: StudioDraft; approved?: StudioDraft & { completedAt: string } };
function validDifficulty(value: unknown): value is Difficulty {
  return isRecord(value) && (value.kind === 'compiler' || value.kind === 'output')
    && Number.isInteger(value.count) && value.count > 0 && value.count <= 99
    && Number.isInteger(value.signature) && value.signature === (value.signature >>> 0)
    && validDate(value.at) && Object.keys(value).every(k => ['kind','count','signature','at','diagnostic'].includes(k))
    && (value.diagnostic === undefined || (value.kind === 'compiler' && typeof value.diagnostic === 'string' && /^CS\d{4}$/.test(value.diagnostic)));
}
export function nextDifficulty(draft: StudioDraft, kind: Difficulty['kind'], previous?: Difficulty, diagnostic?: string): Difficulty {
  let signature = 2166136261;
  for (const c of JSON.stringify([draft.code, draft.input])) signature = Math.imul(signature ^ c.codePointAt(0)!, 16777619) >>> 0;
  const code = kind === 'compiler' ? diagnostic?.match(/\bCS\d{4}\b/)?.[0] : undefined;
  if (previous?.kind === kind && previous.signature === signature && previous.diagnostic === code) return previous;
  return { kind, signature, count: previous?.kind === kind ? Math.min(99, previous.count + 1) : 1,
    at: new Date().toISOString(), ...(code ? { diagnostic: code } : {}) };
}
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
      ...(validDifficulty(item.difficulty) ? { difficulty: item.difficulty } : {}),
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
export function saveStudio(id: string, draft: StudioDraft, passed = false, mode: 'challenge' | 'free' = 'challenge', failure?: Difficulty['kind'], diagnostic?: string) {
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
    if (passed) delete lessons[id].difficulty;
    else if (failure) lessons[id].difficulty = nextDifficulty(clean, failure, previous?.difficulty, diagnostic);
  }
  return writeStored(studioKey, { lessons, lastLesson: id }, studioEvent);
}
