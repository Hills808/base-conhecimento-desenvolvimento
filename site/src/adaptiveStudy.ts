import { getGuidedLesson, guidedIds } from './data/guidedCourse';
import { builds, checkBuild } from './data/guidedBuild';
import { reviewFor } from './data/guidedReview';
import { guidedWorkshops, predictionFeedback } from './data/guidedWorkshops';
import { reinforcementFor, reinforcementVariants, type Exercise } from './data/reinforcement';
import type { FormationProgress, GuidedAttempt } from './formationProgress';
import { solved } from './lessonReview';
import { outputLines, sameOutput } from './sameOutput';
import { isRecord, readStored, validDate, writeStored } from './studyStorage';

export const adaptiveKey = 'curva-aberta-reforco-v1';
export const adaptiveEvent = 'curva-aberta-reforco-change';
type Assistance = 0 | 1 | 2;
type Source = 'question' | 'prediction' | 'build' | 'review' | 'help' | 'request' | 'practice' | 'reasoning';
export type Recommendation = {
  id: string; source: Source; skill: string; reason: string; detail: string; signal: string;
};
export type AdaptiveEntry = {
  variant: number;
  text: string;
  signal: string;
  help: Assistance;
  checkedAt?: string;
  solvedAt?: string;
  proof?: {
    variant: number; text: string; signal: string; helped: boolean;
    afterHelp?: { variant: number; text: string; at: string };
  };
};
export type AdaptiveProgress = Record<string, AdaptiveEntry>;

// A signal identifies the particular question or submission that prompted this
// practice. No need to copy the learner's code or previous response to a new key.
function signalFor(source: Source, checkedAt: string | undefined, context: unknown) {
  const key = JSON.stringify([checkedAt, context]);
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
  return source + '-' + (hash >>> 0).toString(16);
}

function gap(id: string, attempt?: GuidedAttempt): Recommendation | undefined {
  if (!attempt) return;
  const issue = (source: Source, reason: string, detail: string, context: unknown) => ({
    id, source, skill: reviewFor(id, 0).skill, reason, detail,
    signal: signalFor(source, attempt.lastCheckedAt, context),
  });
  const lesson = getGuidedLesson(id);
  if (lesson && attempt.checked && attempt.answer !== null && attempt.answer !== lesson.correct) {
    return issue('question', 'A resposta da questão guiada ainda precisa de um ajuste.',
      lesson.feedback[attempt.answer] ?? lesson.hint, attempt.answer);
  }
  const task = guidedWorkshops[id].task;
  if (attempt.predictionChecked && !sameOutput(attempt.prediction, task.output)) {
    return issue('prediction', 'Sua previsão ficou diferente da saída do programa.',
      predictionFeedback(task, attempt.prediction), attempt.prediction);
  }
  if (attempt.build?.checked && Object.hasOwn(builds, id)) {
    const result = checkBuild(id, attempt.build.code);
    if (!result.ok) return issue('build', 'O painel de senhas ainda não passou no teste.',
      result.message, attempt.build.code);
  }
  const review = attempt.review;
  if (!review) return;
  const drill = reviewFor(id, review.variant);
  const context = [review.variant, review.proofs.at(-1)?.at];
  if (review.checked && !solved(id, review)) {
    return issue('review', 'Na revisão, a saída que você escreveu ficou diferente da esperada.',
      drill.hint, [...context, review.text]);
  }
  if (review.repeat === true) {
    return issue('request', 'Você pediu para rever esse assunto ao avaliar sua explicação.',
      'Tente explicar em voz alta o que muda entre o exemplo da revisão e este exercício.', context);
  }
  if (review.help > 0) {
    return issue('help', solved(id, review) ? 'Você acertou a revisão com ajuda. Agora tente um exemplo diferente.' :
      'Sua revisão tem uma pista aberta. Aqui você pode testar a mesma ideia em outro exemplo.',
    drill.hint, [...context, review.help]);
  }
}

function validVariant(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < reinforcementVariants;
}
function validSignal(value: unknown): value is string {
  return typeof value === 'string' && /^(?:practice|(?:question|prediction|build|review|help|request|reasoning)-[a-f0-9]{1,8})$/.test(value);
}

export function parseAdaptive(raw: unknown): AdaptiveProgress {
  const result: AdaptiveProgress = {};
  if (!isRecord(raw)) return result;
  for (const id of guidedIds) {
    const row = raw[id];
    if (!isRecord(row) || !validVariant(row.variant) || typeof row.text !== 'string' || row.text.length > 250 ||
        !validSignal(row.signal) || ![0, 1, 2].includes(row.help)) continue;
    const item: AdaptiveEntry = { variant: row.variant, signal: row.signal, text: row.text, help: row.help };
    if (validDate(row.checkedAt) && item.text.trim()) {
      item.checkedAt = row.checkedAt;
      if (!item.help && !answeredCorrectly(id, item)) item.help = 1;
    }
    const proof = row.proof;
    if (validDate(row.solvedAt) && isRecord(proof) && validVariant(proof.variant) && validSignal(proof.signal)
      && typeof proof.helped === 'boolean' && typeof proof.text === 'string' && proof.text.length <= 250
      && sameOutput(proof.text, reinforcementFor(id, proof.variant).output)) {
      item.solvedAt = row.solvedAt;
      item.proof = { signal: proof.signal, variant: proof.variant, text: proof.text, helped: proof.helped };
      const earlier = proof.afterHelp;
      if (!proof.helped && isRecord(earlier) && validVariant(earlier.variant) && earlier.variant !== proof.variant
        && validDate(earlier.at) && Date.parse(earlier.at) <= Date.parse(row.solvedAt)
        && typeof earlier.text === 'string' && earlier.text.length <= 250
        && sameOutput(earlier.text, reinforcementFor(id, earlier.variant).output)) {
        item.proof.afterHelp = { variant: earlier.variant, text: earlier.text, at: earlier.at };
      }
    }
    // Keep a correct but unverified answer editable after a malformed import.
    // Without its matching proof the screen must not mark an attempt as finished.
    if (answeredCorrectly(id, item) && (item.help === 2 || item.proof?.signal !== item.signal ||
        item.proof.variant !== item.variant || item.proof.text !== item.text ||
        item.proof.helped !== Boolean(item.help) || item.solvedAt !== item.checkedAt)) delete item.checkedAt;
    result[id] = item;
  }
  return result;
}
export const readAdaptive = () => parseAdaptive(readStored(adaptiveKey));
export function saveAdaptive(id: string, entry: AdaptiveEntry) {
  return writeStored(adaptiveKey, { ...readAdaptive(), [id]: entry }, adaptiveEvent);
}

export function answeredCorrectly(id: string, entry: AdaptiveEntry) {
  return Boolean(entry.checkedAt && sameOutput(entry.text, reinforcementFor(id, entry.variant).output));
}
export function completedReinforcement(progress: FormationProgress, id: string, adaptive = readAdaptive()) {
  const proof = adaptive[id]?.proof;
  const current = pendingGap(id, progress.lessons[id], adaptive[id]);
  return Boolean(proof && (!current || proof.signal === current.signal));
}

const strategies = {
  valor: ['acompanhar valores', 'Anote o valor de cada variável. Atualize a anotação só quando uma instrução mudar esse valor.'],
  caminho: ['seguir o caminho do programa', 'Avalie uma condição por vez. Pule os blocos que não rodam e retome a leitura depois deles.'],
  erro: ['localizar o erro', 'Compare o resultado esperado com o que cada linha faz. Procure o primeiro ponto em que eles se separam.'],
};

function pendingGap(id: string, attempt?: GuidedAttempt, entry?: AdaptiveEntry): Recommendation | undefined {
  const other = gap(id, attempt);
  if (other) return other;
  const difficulty = attempt?.reasoning;
  if (!difficulty || (entry?.solvedAt && Date.parse(entry.solvedAt) >= Date.parse(difficulty.at))) return;
  // Keep the existing exercise and draft when a new challenge requests support.
  const hasDraft = entry && !answeredCorrectly(id, entry) && (entry.text || entry.help);
  if (hasDraft && !entry.signal.startsWith('reasoning-')) return;
  const [topic, detail] = strategies[difficulty.kind];
  return {
    id, source: 'reasoning', skill: reviewFor(id, 0).skill, detail,
    signal: hasDraft ? entry.signal : signalFor('reasoning', difficulty.at, difficulty.kind),
    reason: 'No desafio de ' + topic + ', ' + (difficulty.repeated
      ? 'você precisou de mais de uma tentativa. Vamos testar a mesma ideia em outro exemplo?'
      : 'sua primeira tentativa pediu uma pista. Experimente outro exemplo da aula.'),
  };
}

export function recommendations(progress: FormationProgress, adaptive = readAdaptive()): Recommendation[] {
  const items: Recommendation[] = [];
  for (const id of guidedIds) {
    const entry = adaptive[id];
    const issue = pendingGap(id, progress.lessons[id], entry);
    if (issue) {
      if (entry?.proof?.signal !== issue.signal) items.push(issue);
    } else if (entry?.signal === 'practice' && entry.help && !answeredCorrectly(id, entry)) {
      items.push({ id, skill: reviewFor(id, 0).skill, source: 'practice', signal: 'practice',
        reason: 'Você começou um treino com ajuda e pode retomá-lo aqui.', detail: reinforcementFor(id, entry.variant).hint });
    }
  }
  const priority = (item: Recommendation) => item.id === progress.lastLesson ? 0 :
    ['question', 'prediction', 'build', 'review'].includes(item.source) ? 1 : 2;
  return items.sort((a, b) => priority(a) - priority(b));
}

export function startReinforcement(entry?: AdaptiveEntry, signal = 'practice'): AdaptiveEntry {
  const current: AdaptiveEntry = {
    variant: entry ? (entry.variant + 1) % reinforcementVariants : 0,
    text: '', help: 0, signal,
  };
  if (entry?.proof) { current.proof = entry.proof; current.solvedAt = entry.solvedAt; }
  return current;
}

export function retryingAfterHelp(entry: AdaptiveEntry) {
  return Boolean(entry.proof?.helped && entry.proof.signal === entry.signal &&
    entry.proof.variant !== entry.variant && entry.solvedAt);
}

export function checkReinforcement(id: string, entry: AdaptiveEntry, now = Date.now()): AdaptiveEntry {
  if (entry.checkedAt || !entry.text.trim() || entry.help === 2) return entry;
  const checkedAt = new Date(now).toISOString();
  const checked = { ...entry, checkedAt };
  if (!answeredCorrectly(id, checked)) return { ...checked, help: 1 };
  const proof: AdaptiveEntry['proof'] = { signal: entry.signal, variant: entry.variant, text: entry.text, helped: entry.help > 0 };
  if (!entry.help && retryingAfterHelp(entry) && entry.proof && entry.solvedAt) {
    proof.afterHelp = { variant: entry.proof.variant, text: entry.proof.text, at: entry.solvedAt };
  }
  return { ...checked, solvedAt: checkedAt, proof };
}

// Point to the first divergence without revealing the output.
export function correction(exercise: Exercise, text: string): string {
  const { output, misconception } = exercise;
  if (misconception && sameOutput(text, misconception.guess)) return misconception.feedback;
  if (/Console\s*\.\s*WriteLine\s*\(/i.test(text)) return 'Você escreveu uma instrução em C#. Imagine o resultado na tela e digite apenas o que a pessoa veria.';
  if (sameOutput(text.replace(/["“”]/g, ''), output)) return 'As aspas delimitam o texto no código. Tente escrever o que aparece na tela sem elas.';
  const actual = outputLines(text);
  const expected = outputLines(output);
  const i = expected.findIndex((line, index) => actual[index] !== line);
  if (i < 0) return 'As primeiras linhas conferem. Revise o que escreveu depois delas.';
  if (i >= actual.length) return 'Você acertou o começo. Ainda falta uma linha da saída. Use Enter para continuar.';
  if (actual[i].toLowerCase() === expected[i].toLowerCase()) return 'Confira as maiúsculas e minúsculas na linha ' + (i + 1) + ' da saída.';
  if (actual[i].replace(/\s+/g, '') === expected[i].replace(/\s+/g, '')) return 'Revise os espaços na linha ' + (i + 1) + ' da saída.';
  return (expected.length > 1 ? 'Confira a linha ' + (i + 1) + ' da saída. ' : '') + exercise.hint;
}
