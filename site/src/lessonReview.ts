import { guidedIds } from './data/guidedCourse';
import { reviewFor, variantCount } from './data/guidedReview';
import { sameOutput } from './sameOutput';
import type { FormationProgress } from './formationProgress';
import { isRecord, validDate } from './studyStorage';

export type Proof = { variant: number; text: string; helped: boolean; at: string };
export type Review = {
  variant: number;
  text: string;
  help: 0 | 1 | 2;
  checked: boolean;
  proofs: Proof[];
  repeat?: boolean;
};

const day = 86400000;
const index = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < variantCount;
export function startReview(previous?: Review): Review {
  return { variant: previous ? (previous.variant + 1) % variantCount : 0, text: '', help: 0, checked: false, proofs: previous?.proofs ?? [] };
}

export function solved(id: string, r: Review) {
  return r.checked && sameOutput(r.text, reviewFor(id, r.variant).output);
}

function validProof(id: string, item: unknown): item is Proof {
  return isRecord(item) && index(item.variant) && typeof item.helped === 'boolean' && validDate(item.at)
    && typeof item.text === 'string' && item.text.length <= 250 && sameOutput(item.text, reviewFor(id, item.variant).output);
}

// Keep the first and latest evidence for each program and assistance level.
export function combineProofs(items: Proof[]) {
  const byType = new Map<string, Proof[]>();
  for (const item of [...items].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))) {
    const key = item.variant + '-' + item.helped;
    const first = byType.get(key)?.[0];
    byType.set(key, first && first.at !== item.at ? [first, item] : [item]);
  }
  return [...byType.values()].flat().sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

export function parseReview(id: string, raw: unknown): Review | undefined {
  if (!isRecord(raw) || !index(raw.variant) || typeof raw.text !== 'string' || ![0, 1, 2].includes(raw.help)) return;
  const proofs = Array.isArray(raw.proofs) ? combineProofs(raw.proofs.slice(-24).filter(item => validProof(id, item)).map(({ variant, text, helped, at }) => ({ variant, text, helped, at }))) : [];
  const review: Review = { variant: raw.variant, text: raw.text.slice(0, 250), help: raw.help,
    checked: raw.checked === true && Boolean(raw.text.trim()), proofs };
  if (review.checked && !solved(id, review) && !review.help) review.help = 1;
  if (solved(id, review)) {
    if (!proofs.some(p => p.variant === review.variant && p.text === review.text && p.helped === Boolean(review.help))) review.checked = false;
    else if (typeof raw.repeat === 'boolean') review.repeat = raw.repeat;
  }
  return review;
}

export function checkReview(id: string, review: Review, now = Date.now()): Review {
  if (!review.text.trim() || review.checked) return review;
  const checked = { ...review, checked: true };
  if (!solved(id, checked)) return { ...checked, help: review.help || 1 };
  const proof = { variant: review.variant, text: review.text, helped: Boolean(review.help), at: new Date(now).toISOString() };
  return { ...checked, proofs: combineProofs([...review.proofs, proof]) };
}

export function evidence(review?: Review) {
  const solo = (review?.proofs ?? []).filter(proof => !proof.helped);
  const later = solo.some(p => solo.some(q => p.variant !== q.variant && Date.parse(p.at) - Date.parse(q.at) >= day));
  return { solo: solo.length > 0, later, label: later ? 'Revisada depois' : solo.length ? 'Sem pista' : review?.proofs.length ? 'Com pista' : 'Praticada' };
}

export function reviewQueue({ lessons }: FormationProgress, now = Date.now()) {
  return guidedIds.flatMap(id => {
    const lesson = lessons[id];
    if (!lesson?.completedAt) return [];
    const r = lesson.review;
    const last = r?.proofs.at(-1);
    const { later } = evidence(r);
    const time = Date.parse(last?.at ?? lesson.completedAt);
    const resume = r && !solved(id, r);
    const pending = !last || last.helped || r?.repeat || resume;
    const due = time + (later ? 7 : 1) * day;
    if (!pending && now < due) return [];
    const reason = resume ? 'Retome a tentativa' : r?.repeat ? 'Você pediu para repetir' : last?.helped ? 'Tente outra versão sem a pista' : !last ? 'Teste sem pistas' : 'Hora de relembrar';
    return [{ id, reason, order: resume ? 0 : now >= due ? 1 : 2, time }];
  }).sort((a, b) => a.order - b.order || a.time - b.time);
}
