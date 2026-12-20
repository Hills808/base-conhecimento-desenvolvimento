import assert from 'node:assert/strict';
import { test } from 'node:test';
import path from 'node:path';
import { loadTypeScript } from './load-typescript.mjs';

const src = name => loadTypeScript(path.resolve('src', name + '.ts'));
const { competencyMap } = src('competencyMap');
const { parseFormation } = src('formationProgress');
const { guidedIds, getGuidedLesson } = src('data/guidedCourse');
const { reviewFor } = src('data/guidedReview');
const { startReview, checkReview } = src('lessonReview');
const { recommendations, startReinforcement, checkReinforcement } = src('adaptiveStudy');
const { reinforcementFor } = src('data/reinforcement');
const { parseStudio } = src('studioProgress');
const day = 86400000;
const at = Date.UTC(2025, 0, 1);
const progress = lessons => parseFormation({ lessons });
const row = (lessons, adaptive = {}) => competencyMap(progress(lessons), adaptive)[0];
const solve = (review = startReview(), time = at, help = 0) => checkReview('I01', {
  ...review, help, text: reviewFor('I01', review.variant).output,
}, time);

test('uma competência por aula, na ordem oficial, sem promover notas e rascunhos', () => {
  const p = progress({ I01: { note: 'terminei', prediction: 'rascunho', repairCode: 'código' } });
  const rows = competencyMap(p, { I02: startReinforcement() });
  assert.deepEqual(rows.map(r => r.id), guidedIds);
  for (const r of rows) {
    assert.deepEqual(Object.keys(r).sort(), ['action', 'detail', 'id', 'skill', 'status']);
    assert.equal(r.skill, reviewFor(r.id, 0).skill);
    assert.equal(r.status, 'new');
    assert.equal(r.action, 'lesson');
    assert.ok(r.detail.trim());
  }
});

test('conclusão guiada pede revisão e não significa autonomia', () => {
  assert.equal(row({ I01: { completedAt: new Date(at).toISOString() } }).status, 'practice');
  assert.equal(row({ I01: { completedAt: new Date(at).toISOString() } }).action, 'review');
  const helped = row({ I01: { review: solve(undefined, at, 1) } });
  assert.equal(helped.status, 'support');
  assert.equal(helped.action, 'reinforce');
  const historical = row({ I01: { review: startReview(solve(undefined, at, 1)) } });
  assert.equal(historical.status, 'practice');
  assert.equal(historical.action, 'review');
});

test('retenção exige variantes distintas sem pista e intervalo mínimo de 24 horas', () => {
  const first = solve();
  assert.equal(row({ I01: { review: first } }).status, 'solo');
  const second = (time, help = 0) => solve(startReview(first), time, help);
  assert.equal(row({ I01: { review: second(at + day - 1) } }).status, 'solo');
  assert.equal(row({ I01: { review: second(at + day) } }).status, 'retained');
  assert.equal(row({ I01: { review: second(at + day, 1) } }).status, 'support');
  const same = solve({ ...startReview(), proofs: first.proofs }, at + day);
  assert.equal(row({ I01: { review: same } }).status, 'solo');
});

test('recomendação tem prioridade sobre retenção e reforço resolvido libera evidência anterior', () => {
  const review = solve(startReview(solve()), at + day);
  const p = progress({ I01: { review, checked: true, answer: (getGuidedLesson('I01').correct + 1) % getGuidedLesson('I01').options.length } });
  const issue = recommendations(p, {})[0];
  const before = competencyMap(p, {})[0];
  assert.equal(before.status, 'support');
  assert.equal(before.action, 'reinforce');
  assert.equal(before.detail, issue.reason);
  const entry = startReinforcement(undefined, issue.signal);
  const done = checkReinforcement('I01', { ...entry, text: reinforcementFor('I01', entry.variant).output }, at + 2 * day);
  assert.equal(competencyMap(p, { I01: done })[0].status, 'retained');
});

test('revisão vencida conserva evidência e orienta a relembrar sem alterar entradas', () => {
  const p = progress({ I01: { completedAt: new Date(at).toISOString(), review: solve(startReview(solve()), at + day) } });
  const adaptive = {};
  const snapshot = structuredClone({ p, adaptive });
  const result = competencyMap(p, adaptive)[0];
  assert.equal(result.status, 'retained');
  assert.equal(result.action, 'review');
  assert.match(result.detail, /Hora de relembrar/);
  assert.deepEqual({ p, adaptive }, snapshot);
});

test('reforço concluído sem registro de aula indica prática, sem atribuir domínio', () => {
  const entry = startReinforcement();
  const done = checkReinforcement('I01', { ...entry, text: reinforcementFor('I01', entry.variant).output }, at);
  const item = competencyMap(progress({}), { I01: done })[0];
  assert.equal(item.status, 'practice');
  assert.equal(item.action, 'lesson');
});

const approved = { code: 'Console.WriteLine("Olá");', input: '', completedAt: new Date(at).toISOString() };
const studioWith = lesson => parseStudio({ lessons: { I01: { code: 'rascunho alterado', input: '', ...lesson } } });

test('somente aprovação recuperável do desafio conta como prática do editor', () => {
  for (const lesson of [{}, { completedAt: approved.completedAt }, { freeDraft: approved },
    { approved: { ...approved, completedAt: 'inválido' } }, { approved: { completedAt: approved.completedAt } }]) {
    const item = competencyMap(progress({}), {}, studioWith(lesson))[0];
    assert.equal(item.status, 'new');
    assert.equal(item.action, 'lesson');
  }
  const p = progress({});
  const studio = studioWith({ approved, freeDraft: { code: 'livre', input: '' } });
  const snapshot = structuredClone({ p, studio });
  const rows = competencyMap(p, {}, studio);
  assert.equal(rows[0].status, 'practice');
  assert.equal(rows[0].action, 'review');
  assert.match(rows[0].detail, /recuperável/);
  assert.equal(rows[1].status, 'new');
  assert.deepEqual({ p, studio }, snapshot);
});

test('aprovação do editor preserva prioridade de reforço e critérios de autonomia', () => {
  const studio = studioWith({ approved });
  const first = solve();
  const retained = solve(startReview(first), at + day);
  assert.equal(competencyMap(progress({ I01: { review: first } }), {}, studio)[0].status, 'solo');
  assert.equal(competencyMap(progress({ I01: { review: retained } }), {}, studio)[0].status, 'retained');
  const p = progress({ I01: { review: retained, checked: true,
    answer: (getGuidedLesson('I01').correct + 1) % getGuidedLesson('I01').options.length } });
  const item = competencyMap(p, {}, studio)[0];
  assert.equal(item.status, 'support');
  assert.equal(item.action, 'reinforce');
  assert.equal(item.detail, recommendations(p, {})[0].reason);
});
