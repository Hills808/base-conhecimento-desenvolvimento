import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadTypeScript } from './load-typescript.mjs';

const disk = new Map();
globalThis.window = new EventTarget();
let blocked = false;
globalThis.localStorage = {
  getItem: key => disk.get(key) ?? null,
  setItem(key, value) { if (blocked) throw new Error('blocked'); disk.set(key, value); },
};
const load = file => loadTypeScript(path.resolve('src', file + '.ts'));
const { cases } = load('data/deskCases');
const { simulate, resultFor, fresh, remember, canFinish, readDesk, writeDesk, parseDesk, deskKey,
  firstNoteKey, mergeDesk, evidence, suggestedCase } = load('deskProgress');
const { makeBackup, parseBackup, restoreBackup, backupSummary } = load('studyBackup');
const { report } = load('deskReport');
const run = (item, record, request) => remember(item, record, resultFor(request));
const ids = path => resultFor(path).body.map(row => row.id);
const stamp = '2026-12-14T12:00:00.000Z';

function complete(item) {
  const record = { ...fresh(item), prediction: 0, review: item.answer, note: 'Conclusão' };
  return { ...item.pair.reduce((value, path) => run(item, value, path), record), completedAt: stamp };
}

test('contrato da oficina, controle, interseção, vazio e campo presente só na saída', () => {
  assert.deepEqual(ids('/chamados'), [101, 102, 103, 104]);
  assert.deepEqual(ids(cases[0].pair[0]), [101, 102, 104]);
  assert.deepEqual(ids(cases[0].pair[1]), [101, 104]);
  assert.deepEqual(ids(cases[1].pair[0]), []);
  assert.equal(resultFor(cases[1].pair[1]).status, 400);
  assert.deepEqual(resultFor(cases[1].pair[1]).body, { erro: 'Use rede ou acesso em categoria.' });
  assert.deepEqual(ids(cases[2].pair[0]), ids(cases[2].pair[1]));
  assert.equal(resultFor(cases[2].pair[1]).body[0].prioridade, 'normal');
  assert.equal(resultFor('/chamados?status=Aberto').status, 400);
  assert.equal(resultFor('/chamados?status=').status, 400);
});

test('os seis arquivos do Bruno usam o par exato de cada caso', () => {
  cases.forEach((item, index) => item.pair.forEach((query, side) => {
    const file = 'public/lab/api/Bruno/0' + (index+1) + '-' + (side ? 'B' : 'A') + '.bru';
    const text = readFileSync(file, 'utf8');
    assert.equal(text.match(/url: (.+)/)[1], 'http://127.0.0.1:5081' + query);
    assert(text.includes('res.getStatus()).to.equal(' + resultFor(query).status + ')'));
  }));
});

test('a bancada rejeita entradas fora do exercício sem inventar um status da API', () => {
  for (const value of ['', 'https://exemplo.test', '//chamados', 'GET /chamados', '/chamados?status=aberto&status=fechado',
    '/chamados?token=teste', '/chamados?categoria', '/chamados?status='+'x'.repeat(170)]) {
    assert(simulate(value).problem);
    assert.equal(simulate(value).status, undefined);
  }
});

test('previsão errada é preservada, ordem de parâmetros é livre e os dois controles ficam no histórico', () => {
  for (const item of cases) {
    let v = { ...fresh(item), prediction: (item.correct + 1) % 3, review: item.answer, note: 'Evidência' };
    assert.equal(canFinish(item, v), false);
    for (const query of item.pair) {
      const reverse = query.split('?')[1].split('&').reverse().join('&');
      v = run(item, v, '/chamados?' + reverse);
    }
    assert.equal(canFinish(item, v), true);
    for (let i = 0; i < 16; i++) v = run(item, v, '/chamados?categoria=outra' + i);
    assert.equal(v.history.length, 10);
    assert(evidence(item, v).every(Boolean));
    assert.equal(canFinish(item, { ...v, note: '   ' }), false);
    assert.equal(canFinish(item, { ...v, review: (item.answer + 1) % 3 }), false);
    assert.equal(canFinish(item, { ...v, prediction: null }), false);
    assert.equal(canFinish(item, { ...v, history: [item.pair[0], item.pair[0]] }), false);
    const text = report(item, v);
    for (const query of evidence(item, v)) assert(text.includes('GET ' + query.path));
    assert(text.includes(item.options[v.prediction]));
    assert(text.includes('Evidência'));
    assert(!text.includes('outra15'));
  }
});

test('a primeira anotação antiga em texto puro entra na cópia e volta junto com o caso', () => {
  disk.clear();
  disk.set(firstNoteKey, '"Teste"\nSegunda linha 😊');
  const item = cases[0];
  const desk = { ...readDesk(), last: item.id, records: { [item.id]: complete(item) } };
  assert.equal(desk.firstNote, disk.get(firstNoteKey));
  writeDesk(desk);
  assert.equal(suggestedCase(readDesk()).id, cases[1].id);
  const backup = parseBackup(JSON.stringify(makeBackup()));
  assert.equal(backupSummary(backup).deliveries, 1);
  assert.equal(backupSummary(backup).evidence, 2);
  disk.clear();
  assert(restoreBackup(backup, false));
  assert.deepEqual(readDesk(), desk);
  assert.equal(mergeDesk(desk, { records: {}, firstNote: 'Importada' }, false).firstNote, desk.firstNote);
  assert.equal(mergeDesk(desk, { records: {}, firstNote: 'Importada' }, true).firstNote, 'Importada');
  assert.deepEqual(mergeDesk(desk, { records: {}, firstNote: '' }, true), desk);
  assert.equal(mergeDesk(desk, { records: {}, firstNote: 'Nova tentativa', firstPredictionChecked: false }, true).firstPredictionChecked, undefined);
  delete backup.data[deskKey];
  assert(restoreBackup(parseBackup(JSON.stringify(backup)), true));
  assert.deepEqual(readDesk(), desk);
});

test('rejeita adulteração e evita aceitar um caso concluído sem as duas provas', () => {
  const item = cases[1];
  const v = complete(item);
  for (const patch of [{ input: 3 }, { history: [] }, { history: ['https://site.test'] }, { review: 999 }, { note: null },
    { prediction: -1 }, { completedAt: 'erro' }, { note: ' ' }, { history: [item.pair[0], item.pair[0]] }]) {
    const b = makeBackup();
    b.data[deskKey] = { records: { [item.id]: { ...v, ...patch } } };
    assert.throws(() => parseBackup(JSON.stringify(b)));
  }
  assert.throws(() => parseDesk({ records: { unknown: v } }, true));
  const polluted = makeBackup();
  polluted.data.constructor = {};
  assert.throws(() => parseBackup(JSON.stringify(polluted)));
});

test('se o armazenamento falha, o rascunho ainda pode ser exportado nesta visita', () => {
  disk.clear();
  blocked = true;
  const v = { records: { rede: complete(cases[0]) }, firstNote: 'Ainda aqui' };
  assert.equal(writeDesk(v), false);
  assert.deepEqual(parseBackup(JSON.stringify(makeBackup())).data[deskKey], v);
  blocked = false;
  assert(writeDesk(v));
});

test('rascunho com uma consulta indica a evidência que falta', () => {
  const c = cases[0];
  const draft = run(c, { ...fresh(c), prediction: 1 }, c.pair[0]);
  assert.match(report(c, draft), /Falta registrar/);
  assert.doesNotMatch(report(c, complete(c)), /Falta registrar/);
});

test('editar uma conclusão sem espaço local mantém o texto e as evidências na cópia', () => {
  disk.clear();
  const record = complete(cases[1]);
  const draft = { ...record, note: 'Análise revisada', completedAt: undefined };
  blocked = true;
  try {
    assert.equal(writeDesk({ last: 'vazio', records: { vazio: draft } }), false);
    const restored = parseBackup(JSON.stringify(makeBackup())).data[deskKey];
    assert.deepEqual(restored, readDesk());
    assert.equal(restored.records.vazio.note, draft.note);
    assert.equal(Object.hasOwn(restored.records.vazio, 'completedAt'), false);
    assert.deepEqual(restored.records.vazio.history, record.history);
  } finally {
    blocked = false;
    writeDesk({ records: {} });
  }
});

test('a oficina usa o contrato e preserva as consultas resolvidas ao combinar cópias', () => {
  const { requests } = load('data/guidedRequests');
  assert.deepEqual(requests.map(r => r.ids), [[103], [102], []]);
  requests.forEach(task => assert.deepEqual(ids(task.path), task.ids));
  disk.clear();
  const a = { records: {}, requests: [requests[0].id] };
  const b = { records: {}, requests: [requests[1].id] };
  assert(writeDesk(a));
  const saved = parseBackup(JSON.stringify(makeBackup()));
  assert.deepEqual(saved.data[deskKey], a);
  assert(writeDesk(b));
  assert(restoreBackup(saved, false));
  assert.deepEqual(new Set(readDesk().requests), new Set([...a.requests, ...b.requests]));
  assert.deepEqual(mergeDesk(a, { records: {} }, true), a);
  assert.throws(() => parseDesk({ records: {}, requests: ['unknown'] }, true));
  assert.throws(() => parseDesk({ records: {}, requests: [...a.requests, ...a.requests] }, true));
});
