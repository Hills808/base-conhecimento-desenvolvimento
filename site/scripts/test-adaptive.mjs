import assert from 'node:assert/strict';
import { test } from 'node:test';
import path from 'node:path';
import { loadTypeScript } from './load-typescript.mjs';

const source = name => loadTypeScript(path.resolve('src', name + '.ts'));
const {
  answeredCorrectly, checkReinforcement, completedReinforcement, correction, parseAdaptive,
  readAdaptive, recommendations, retryingAfterHelp, saveAdaptive, startReinforcement,
} = source('adaptiveStudy');
const { reinforcementFor, reinforcementVariants } = source('data/reinforcement');
const { guidedIds, getGuidedLesson } = source('data/guidedCourse');
const { guidedWorkshops } = source('data/guidedWorkshops');
const { builds } = source('data/guidedBuild');
const { parseFormation } = source('formationProgress');
const { checkReview, startReview } = source('lessonReview');
const { reviewFor } = source('data/guidedReview');
const now = Date.UTC(2026, 11, 16, 17);
const progress = (lessons, lastLesson) => parseFormation({ lessons, lastLesson });
const missed = id => {
  const lesson = getGuidedLesson(id);
  return { answer: (lesson.correct + 1) % lesson.options.length, checked: true };
};
const solve = (id, entry) => checkReinforcement(id, { ...entry, text: reinforcementFor(id, entry.variant).output }, now);

test('segunda tentativa independente preserva o acerto com ajuda nas 24 aulas', () => {
  for (const id of guidedIds) {
    const first = solve(id, { ...startReinforcement(), help: 1 });
    const next = startReinforcement(first);
    assert.ok(retryingAfterHelp(next));
    assert.equal(next.text, '');
    assert.equal(next.help, 0);
    assert.deepEqual(next.proof, first.proof);
    const draft = parseAdaptive({ [id]: { ...next, text: 'rascunho' } })[id];
    assert.equal(draft.text, 'rascunho');
    const second = solve(id, draft);
    assert.equal(second.proof.helped, false);
    assert.deepEqual(second.proof.afterHelp, { variant: first.variant, text: first.text, at: first.solvedAt });
    assert.deepEqual(parseAdaptive({ [id]: second })[id], second);
    assert.equal(solve(id, { ...next, help: 1 }).proof.afterHelp, undefined);
    assert.equal(solve(id, { ...next, help: 2 }).proof, first.proof);
    second.proof.afterHelp.text = 'inválido';
    assert.equal(parseAdaptive({ [id]: second })[id].proof.afterHelp, undefined);
  }
});

test('duas versões por aula com foco, pista, correção e resultados distintos', () => {
  assert.equal(reinforcementVariants, 2);
  for (const id of guidedIds) {
    const a = reinforcementFor(id, 0), b = reinforcementFor(id, 1);
    assert.notEqual(a.output, b.output, id);
    assert.ok(a.code !== b.code || a.input !== b.input, id);
    for (const item of [a, b]) {
      assert.ok(item.code.split('\n')[item.focusLine - 1]?.trim(), id);
      assert.ok(item.hint.trim() && item.explanation.trim() && item.output.trim(), id);
      if (item.misconception) {
        assert.notEqual(item.misconception.guess, item.output);
        assert.equal(correction(item, item.misconception.guess), item.misconception.feedback);
      }
    }
  }
});

test('uma visita, resposta incompleta e acerto não geram dificuldade', () => {
  const clean = progress({
    I01: { ...missed('I01'), checked: false },
    I02: { answer: getGuidedLesson('I02').correct, checked: true },
    I03: { prediction: 'rascunho' }, I04: { review: startReview() },
    I05: { build: { code: builds.I05.example, checked: true } },
    I06: { prediction: guidedWorkshops.I06.task.output, predictionChecked: true },
  });
  assert.deepEqual(recommendations(progress({}), {}), []);
  assert.deepEqual(recommendations(clean, { I03: startReinforcement() }), []);
});

test('retoma o erro recente e mostra uma única recomendação por aula', () => {
  const task = guidedWorkshops.I07.task;
  const study = progress({
    I01: { ...missed('I01'), predictionChecked: true, prediction: 'tentei' },
    I05: { build: { code: builds.I05.starter, checked: true } },
    I07: { predictionChecked: true, prediction: task.errors[0].guess },
  }, 'I07');
  const items = recommendations(study, {});
  assert.deepEqual(items.map(r => r.source), ['prediction', 'question', 'build']);
  assert.equal(items[0].detail, task.errors[0].feedback);
  assert.equal(items[1].detail, getGuidedLesson('I01').feedback[study.lessons.I01.answer]);
  assert.ok(items.every(x => x.skill && x.reason && x.detail));
});

test('distingue erro na revisão, pista e pedido de repetir', () => {
  const r = startReview();
  const pass = id => checkReview(id, { ...r, text: reviewFor(id, 0).output }, now);
  const study = progress({
    I01: { review: { ...r, help: 1 } },
    I02: { review: checkReview('I02', { ...r, text: 'falta' }, now) },
    I03: { review: { ...pass('I03'), repeat: true } },
    I04: { review: pass('I04') },
  });
  assert.deepEqual(recommendations(study, {}).map(x => [x.id, x.source]),
    [['I02', 'review'], ['I01', 'help'], ['I03', 'request']]);
});

test('resolver um treino não conclui a aula nem oculta um novo erro', () => {
  const study = progress({ I01: { ...missed('I01'), lastCheckedAt: new Date(now - 500).toISOString() } });
  const before = structuredClone(study);
  const [gap] = recommendations(study, {});
  const answered = solve('I01', startReinforcement(undefined, gap.signal));
  const saved = parseAdaptive({ I01: answered });
  assert.equal(saved.I01.proof.helped, false);
  assert.equal(completedReinforcement(study, 'I01', saved), true);
  assert.deepEqual(recommendations(study, saved), []);
  assert.deepEqual(study, before);
  const next = progress({ I01: { ...study.lessons.I01, lastCheckedAt: new Date(now + 500).toISOString() } });
  assert.equal(completedReinforcement(next, 'I01', saved), false);
  assert.notEqual(recommendations(next, saved)[0].signal, gap.signal);
});

test('tentativa sem resposta ou com solução revelada não ganha registro', () => {
  const first = startReinforcement();
  assert.equal(checkReinforcement('I03', first), first);
  const revealed = { ...first, help: 2, text: reinforcementFor('I03', 0).output };
  assert.equal(checkReinforcement('I03', revealed), revealed);
  assert.equal(answeredCorrectly('I03', revealed), false);
  const retry = startReinforcement(revealed);
  assert.equal(retry.variant, 1);
  assert.equal(retry.help, 0);
  assert.equal(retry.text, '');
});

test('corrigir depois de um erro mantém o registro de ajuda e preserva a prova ao repetir', () => {
  const wrong = checkReinforcement('I03', { ...startReinforcement(), text: 'Entrada' }, now);
  assert.equal(wrong.help, 1);
  assert.equal(wrong.solvedAt, undefined);
  assert.equal(recommendations(progress({}), { I03: wrong })[0].source, 'practice');
  const fixed = checkReinforcement('I03', { ...wrong, text: 'Entrada\r\nPortão A\r\n', checkedAt: undefined }, now + 500);
  assert.ok(fixed.proof.helped);
  const next = parseAdaptive({ I03: startReinforcement(fixed) });
  assert.deepEqual(next.I03.proof, fixed.proof);
  assert.equal(next.I03.solvedAt, fixed.solvedAt);
  assert.equal(answeredCorrectly('I03', next.I03), false);
  assert.equal(startReinforcement(next.I03).variant, 0);
});

test('pistas indicam linha, aspas, espaços, caixa ou sobra de texto sem expor a saída', () => {
  const task = reinforcementFor('I03', 0);
  assert.match(correction(task, 'Entrada'), /falta/);
  assert.match(correction(task, 'Entrada\nPortão A\nmais'), /depois/);
  assert.match(correction(task, 'Entrada\nportão A'), /maiúsculas.*linha 2/);
  assert.match(correction(task, 'Entrada\nPortãoA'), /espaços.*linha 2/);
  assert.match(correction(task, '"Entrada"\n"Portão A"'), /aspas/);
  assert.match(correction(task, 'Console.WriteLine("aviso");'), /instrução/);
});

test('leitura valida variantes e evidências, preserva rascunhos e ignora chaves desconhecidas', () => {
  const entry = solve('I01', startReinforcement());
  const raw = {
    I01: { ...entry, proof: { ...entry.proof, text: 'inválido' } },
    I02: { ...entry, signal: 'https://example.invalid/' },
    I03: { ...entry, variant: 2 }, I04: { ...entry, text: 'a'.repeat(251) },
    I05: { ...entry, help: -1 }, constructor: entry, invalid: entry,
  };
  const result = parseAdaptive(raw);
  assert.deepEqual(Object.keys(result), ['I01']);
  assert.equal(result.I01.solvedAt, undefined);
  assert.equal(result.I01.proof, undefined);
  assert.equal(answeredCorrectly('I01', result.I01), false);
  assert.equal(completedReinforcement(progress({}), 'I01', result), false);
  const storage = new Map();
  const local = globalThis.localStorage;
  try {
    globalThis.localStorage = { setItem: (key, value) => storage.set(key, value), getItem: key => storage.get(key) };
    assert.equal(saveAdaptive('I01', entry), true);
    assert.equal(saveAdaptive('I02', startReinforcement()), true);
    assert.deepEqual(readAdaptive(), { I01: entry, I02: startReinforcement() });
  } finally {
    if (local) globalThis.localStorage = local;
    else delete globalThis.localStorage;
  }
});

test('96 alternativas incorretas têm pistas específicas e distintas', () => {
  const { challengesFor } = source('reasoning');
  const { reasoningHints } = source('reasoningHints');
  const { errorHint } = source('errorHints');
  let total = 0;
  for (const id of guidedIds) for (const task of challengesFor(id)) {
    const hints = task.options.flatMap((_, index) => index === task.correct ? [] : [
      task.kind === 'erro' ? errorHint(id, task, index) : reasoningHints[id + ':' + task.kind]?.[index]
    ]);
    assert.ok(hints.every(text => text?.trim() && text !== task.hint), id);
    assert.equal(new Set(hints).size, 2);
    total += hints.length;
  }
  assert.equal(total, 96);
});

test('reforço de raciocínio respeita evidências e reaparece só após novo erro', () => {
  const { mergeSection } = source('studyBackup');
  const { formationKey } = source('formationProgress');
  const reasoning = { kind: 'valor', repeated: true, at: new Date(now - 1000).toISOString() };
  const study = progress({ I06: { reasoning, note: 'Rascunho' } });
  const [item] = recommendations(study, {});
  assert.equal(item.source, 'reasoning');
  const saved = parseAdaptive({ I06: solve('I06', startReinforcement(undefined, item.signal)) });
  assert.deepEqual(recommendations(study, saved), []);
  assert.ok(completedReinforcement(study, 'I06', saved));
  const next = progress({ I06: { reasoning: { ...reasoning, kind: 'erro', at: new Date(now + 1000).toISOString() } } });
  assert.equal(recommendations(next, saved).length, 1);
  assert.equal(completedReinforcement(next, 'I06', saved), false);
  for (const prefer of [true, false]) {
    const merged = mergeSection(formationKey, study, next, prefer);
    assert.equal(merged.lessons.I06.reasoning.kind, 'erro');
  }
  assert.equal(recommendations(progress({ I06: { reasoning, ...missed('I06') } }), {})[0].source, 'question');
  assert.deepEqual(recommendations(progress({ I06: { reasoning: { kind: 'x', at: 'inválido' } } }), {}), []);
});

test('sugestão adaptativa preserva o rascunho em andamento', () => {
  const study = progress({ I06: { reasoning: { kind: 'valor', at: new Date(now).toISOString() } } });
  const draft = { ...startReinforcement(), text: 'minha tentativa' };
  assert.deepEqual(recommendations(study, { I06: draft }), []);
  const current = { ...draft, signal: 'reasoning-abcd' };
  assert.equal(recommendations(study, { I06: current })[0].signal, current.signal);
});
