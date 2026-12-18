import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { loadTypeScript } from './load-typescript.mjs';

const disk = new Map();
let blocked = false;
globalThis.localStorage = {
  getItem: key => disk.get(key) ?? null,
  setItem: (key, value) => { if (blocked) throw new Error('blocked'); disk.set(key, value); },
};
globalThis.window = new EventTarget();
globalThis.CustomEvent = class extends Event {
  constructor(type, options) { super(type); this.detail = options?.detail; }
};
const { parsePractices, mergePractices, readPractices, savePractice, startPractice, checkedPractice,
  practiceStorageKey, practiceEvent } = loadTypeScript(path.resolve('src/editorPractice.ts'));
const signal = '2026-12-16T10:00:00.000Z';
const initial = () => startPractice(undefined, signal, 'compiler', 'CS1002');

test('somente IDs do curso guiado são aceitos', () => {
  const { guidedIds } = loadTypeScript(path.resolve('src/data/guidedCourse.ts'));
  const entries = Object.fromEntries(guidedIds.map(id => [id, initial()]));
  assert.deepEqual(Object.keys(parsePractices(entries)), guidedIds);
  for (const id of ['mod-0-0', 'lab-api', 'I00', 'M06', 'i01']) {
    assert.deepEqual(parsePractices({ [id]: initial() }), {});
    assert.equal(savePractice(id, initial()), false);
  }
});

test('início alterna variantes, preserva prova e contagem, limpa rascunho e ajuda', () => {
  const first = initial();
  assert.equal(first.variant, 0);
  const solved = checkedPractice({ ...first, text: 'resposta' }, true);
  assert.equal(solved.attempts, 1); assert.equal(solved.solo, true);
  assert.equal(solved.proof.solo, true);
  const next = startPractice(solved, signal, 'output', '');
  assert.equal(next.variant, 1); assert.equal(next.text, ''); assert.equal(next.help, 0);
  assert.equal(next.attempts, 1); assert.equal(next.solvedAt, undefined);
  assert.deepEqual(next.proof, solved.proof);
  assert.equal(startPractice(next, signal, 'output', '').variant, 0);
});

test('erros contam tentativas, ajuda impede solo, prova registra o último acerto', () => {
  const failed = checkedPractice(initial(), false);
  assert.equal(failed.attempts, 1); assert.equal(failed.proof, undefined);
  const helped = checkedPractice({ ...failed, help: 1 }, true);
  assert.equal(helped.attempts, 2); assert.equal(helped.solo, false); assert.equal(helped.proof.solo, false);
  const solo = checkedPractice({ ...helped, help: 0 }, true);
  const repeat = checkedPractice(startPractice(solo, signal, 'output', ''), true);
  const assisted = checkedPractice({ ...repeat, help: 2 }, true);
  assert.equal(assisted.solo, false); assert.equal(assisted.proof.solo, false);
  assert.equal(solo.proof.solo, true); assert.equal(failed.attempts, 1);
});

test('importação rejeita formatos inválidos, limita texto e descarta metadados falsos', () => {
  const entry = initial();
  assert.deepEqual(parsePractices(null), {}); assert.deepEqual(parsePractices([]), {});
  for (const patch of [{ signal: 'ontem' }, { signal: '2026-02-30T10:00:00.000Z' },
    { updatedAt: '16/12/2026' }, { kind: 'fake' }, { variant: 2 }, { diagnostic: 'CS1' },
    { help: -1 }, { help: 0.1 }, { attempts: Infinity }, { text: null }]) {
    assert.deepEqual(parsePractices({ 'I01': { ...entry, ...patch } }), {});
  }
  const imported = parsePractices({ 'I01': { ...entry, text: 'x'.repeat(1600),
    solvedAt: signal, solo: 'true', proof: { kind: 'output', variant: 5, at: signal, solo: true }, extra: 'drop' } });
  assert.equal(imported['I01'].text.length, 1500);
  assert.equal(imported['I01'].solvedAt, undefined); assert.equal(imported['I01'].proof, undefined);
  assert.equal(imported['I01'].extra, undefined);
  assert.deepEqual(parsePractices(JSON.parse('{"__proto__":{},"constructor":{}}')), {});
  assert.deepEqual(parsePractices({ 'unknown': entry }), {});
  assert.throws(() => startPractice(undefined, 'invalid', 'compiler', ''), TypeError);
});

test('restaurar mantém aulas, tentativas e prova sem duplicar importações', () => {
  const solved = { ...checkedPractice(initial(), true), updatedAt: '2026-12-16T11:00:00.000Z' };
  const draft = { ...initial(), attempts: 6, text: 'mais recente', updatedAt: '2026-12-16T12:00:00.000Z' };
  const first = { 'I01': solved, 'M05': initial() };
  const merged = mergePractices(first, { 'I01': draft });
  assert.equal(merged['I01'].attempts, 6); assert.equal(merged['I01'].text, 'mais recente');
  assert.deepEqual(merged['I01'].proof, solved.proof);
  assert.equal(merged['I01'].solvedAt, undefined);
  assert(merged['M05']);
  assert.deepEqual(mergePractices(merged, first), merged);
  assert.equal(mergePractices({ 'I01': draft }, first)['I01'].text, 'mais recente');
  const other = startPractice(solved, '2026-12-16T13:00:00.000Z', 'output', '');
  other.updatedAt = '2026-12-16T13:00:00.000Z';
  assert.equal(mergePractices(first, { 'I01': other })['I01'].solvedAt, undefined);
});

test('persistência isolada emite evento e conserva treino em memória se bloqueada', () => {
  let notified = 0; window.addEventListener(practiceEvent, () => notified++);
  disk.set('outra-chave', 'preservada');
  assert.equal(savePractice('I01', initial()), true);
  assert.equal(savePractice('M05', initial()), true);
  assert(disk.has(practiceStorageKey)); assert.equal(notified, 2);
  assert.equal(savePractice('invalid', initial()), false);
  blocked = true;
  assert.equal(savePractice('I01', checkedPractice(readPractices()['I01'], true)), false);
  assert.equal(readPractices()['I01'].attempts, 1); assert(readPractices()['M05']);
  blocked = false;
  assert.equal(savePractice('I01', readPractices()['I01']), true);
  assert.equal(disk.get('outra-chave'), 'preservada');
});

test('mesclagem mantém nova tentativa da mesma variante e a última prova, mesmo assistida', () => {
  const earlier = { ...checkedPractice(initial(), true), updatedAt: '2026-12-16T11:00:00.000Z',
    solvedAt: '2026-12-16T11:00:00.000Z',
    proof: { kind: 'compiler', variant: 0, at: '2026-12-16T11:00:00.000Z', solo: true } };
  const pending = { ...initial(), attempts: 5, text: 'nova tentativa', updatedAt: '2026-12-16T12:00:00.000Z' };
  for (const [first, preferred] of [[earlier, pending], [pending, earlier]]) {
    const merged = mergePractices({ I01: first }, { I01: preferred }).I01;
    assert.equal(merged.text, pending.text); assert.equal(merged.attempts, 5);
    assert.equal(merged.solvedAt, undefined); assert.equal(merged.solo, undefined);
    assert.deepEqual(merged.proof, earlier.proof);
  }
  const newer = { ...pending, proof: { kind: 'output', variant: 1, at: '2026-12-16T12:00:00.000Z', solo: false } };
  for (const [first, preferred] of [[earlier, newer], [newer, earlier]]) {
    assert.deepEqual(mergePractices({ I01: first }, { I01: preferred }).I01.proof, newer.proof);
  }
});

test('cópias com origem comum somam só as tentativas independentes', () => {
  const a = 'a'.repeat(32), b = 'b'.repeat(32), c = 'c'.repeat(32);
  const left = { I01: { ...initial(), attempts: 3, counts: { [a]: 1, [b]: 2 } } };
  const right = { I01: { ...initial(), attempts: 4, counts: { [a]: 1, [c]: 3 } } };
  const merged = mergePractices(left,right);
  assert.equal(merged.I01.attempts,6);
  assert.equal(mergePractices(merged,left).I01.attempts,6);
  assert.equal(mergePractices(right,merged).I01.attempts,6);
});

const { resumeExercise, editorExercise } = loadTypeScript(path.resolve('src/editorExercises.ts'));
test('um erro novo alterna o exemplo e preserva o rascunho durante a tentativa', () => {
  const issue = { at: '2026-12-16T07:00:00-03:00', kind:'compiler', diagnostic:'CS1002' };
  const first = resumeExercise('I01',issue);
  assert.equal(first.signal,signal);
  const draft = { ...first, text:'em edição', help:1 };
  const later = { ...issue, at:'2026-12-16T08:00:00-03:00' };
  assert.equal(resumeExercise('I01',later,draft).text,draft.text);
  const done = checkedPractice(draft,true);
  assert.deepEqual(resumeExercise('I01',issue,done),done);
  const again = resumeExercise('I01',later,done);
  assert.notEqual(again.variant,first.variant);
  assert.equal(again.help,0);
  assert.equal(again.solvedAt,undefined);
  assert.deepEqual(again.proof,done.proof);
  assert.notEqual(again.text,first.text);
});

test('as 24 aulas oferecem dois exemplos e separam compilação, lógica e previsão', () => {
  const { guidedIds } = loadTypeScript(path.resolve('src/data/guidedCourse.ts'));
  for(const id of guidedIds) {
    const issue = { at:signal, kind:'output' };
    const pair = [1,0].map(prior => resumeExercise(id,issue,undefined,prior));
    assert.deepEqual(pair.map(x=>x.variant),[0,1]);
    const [a,b] = pair.map(x=>editorExercise(id,x));
    assert.notDeepEqual(a,b);
    for(const task of [a,b]) {
      if(['U09','U10','U10P','M03','M05'].includes(id)) {
        assert.equal(task.mode,'logic');
        assert.equal(new Set(task.tests.map(x=>x.output)).size,2);
      } else assert.equal(task.mode,'prediction');
      assert.equal(editorExercise(id,initial()).mode,'compiler');
    }
  }
});
