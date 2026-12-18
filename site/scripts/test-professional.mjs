import assert from 'node:assert/strict';
import { test } from 'node:test';
import path from 'node:path';
import { loadTypeScript } from './load-typescript.mjs';

const source = file => loadTypeScript(path.resolve('src', file + '.ts'));
const { resultFor, operation, version } = source('deskProgress');
const { failedStorageKeys } = source('studyStorage');
const {
  professionalKey, professionalEvent, assignments, beginAttempt, requestPath,
  rememberTrial, availableStep, analysisHint, reportHint, reportEvidence, canComplete, professionalReport,
  parseProfessional, readProfessional, saveProfessional, mergeProfessional,
} = source('professionalLab');
const [access, alerts] = assignments;
const stamp = '2026-12-15T18:00:00.000Z';
const single = (a, record) => ({ last: a.id, records: { [a.id]: record } });
const withContract = a => ({ ...beginAttempt(), step: 1, contract: a.contract.correct });
function withTrials(a) {
  return a.trials.reduce((draft, { path }) => rememberTrial(a, draft, path), withContract(a));
}
function complete(a) {
  const conclusion = a === access ? 'O #102 está aberto e é de acesso.' :
    'O #101 tem prioridade normal e causaria um alarme falso.';
  const next = a === access ? 'Testar a ausência de pedidos em aberto.' :
    'Repetir com o filtro implementado e verificar se o #101 saiu da lista.';
  return { ...withTrials(a), step: 3, decision: a.decision.correct,
    proof: a.proof, conclusion, next, evidenceChoice: reportEvidence(a).correct, completedAt: stamp };
}

test('o contrato e os controles oferecem as quatro consultas de cada demanda', () => {
  assert.deepEqual(assignments.map(a => a.id), ['acesso', 'alertas']);
  assert.deepEqual(operation.parameters.map(p => p.name), ['status', 'categoria']);
  assert.equal(requestPath('', ''), '/chamados');
  for (const a of assignments) {
    assert.equal(a.trials.length, 4);
    for (const { path } of a.trials) {
      const q = new URLSearchParams(path.split('?')[1]);
      assert.equal(requestPath(q.get('status'), q.get('categoria'), q.get('prioridade')), path);
    }
    for (const question of [a.contract, a.decision]) {
      assert.ok(question.options[question.correct]);
      assert.equal(question.feedback.length, question.options.length);
      assert.ok(question.feedback.every(Boolean));
    }
    assert.equal(withTrials(a).tests.length, 4);
  }
});

test('a fila combina condições e distingue a lista vazia do erro de entrada', () => {
  const [baseline, filtered, empty, wrong] = access.trials.map(t => resultFor(t.path));
  assert.deepEqual(baseline.body.map(t => t.id), [101, 102, 104]);
  assert.deepEqual(filtered.body.map(t => t.id), [Number(access.proof)]);
  assert.equal(filtered.body[0].categoria, 'acesso');
  assert.equal(filtered.body[0].status, 'aberto');
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.body, []);
  assert.equal(wrong.status, 400);
  assert.match(wrong.body.erro, /categoria/);
});

test('a amostra mista revela o parâmetro ignorado mesmo com HTTP 200', () => {
  const [closed, closedHigh, open, openHigh] = alerts.trials.map(t => resultFor(t.path));
  assert.ok([closed, closedHigh, open, openHigh].every(r => r.status === 200));
  assert.deepEqual(closed.body.map(t => t.prioridade), ['alta']);
  assert.deepEqual(closedHigh.body, closed.body);
  assert.deepEqual(openHigh.body, open.body);
  assert.deepEqual(openHigh.body.map(t => t.prioridade), ['normal', 'alta']);
  assert.equal(String(openHigh.body[0].id), alerts.proof);
});

test('os marcos do plano exigem contrato, quatro evidências, decisão e número correto', () => {
  for (const a of assignments) {
    const start = beginAttempt();
    assert.equal(availableStep(a, start), 0);
    assert.equal(rememberTrial(a, start, a.trials[0].path), start);
    let draft = withContract(a);
    assert.equal(availableStep(a, draft), 1);
    draft = rememberTrial(a, draft, '/chamados');
    for (const { path } of a.trials.toReversed()) {
      assert.equal(availableStep(a, draft), 1);
      draft = rememberTrial(a, draft, path);
      assert.deepEqual(rememberTrial(a, draft, path), draft);
    }
    assert.equal(availableStep(a, draft), 2);
    assert.equal(draft.tests.length, 5);
    draft = { ...draft, step: 2, proof: '#' + a.proof };
    assert.ok(analysisHint(a, draft));
    draft.decision = (a.decision.correct + 1) % a.decision.options.length;
    assert.equal(analysisHint(a, draft), a.decision.feedback[draft.decision]);
    draft.decision = a.decision.correct;
    assert.equal(analysisHint(a, { ...draft, proof: a.proof + '1' }), a.proofHint);
    assert.equal(availableStep(a, draft), 3);
    assert.equal(canComplete(a, draft), false);
    const done = complete(a);
    assert.equal(canComplete(a, done), true);
    assert.equal(rememberTrial(a, done, '/chamados'), done);
  }
});

test('somente opções da bancada entram no histórico, sem misturar os cenários', () => {
  const draft = withContract(access);
  for (const path of ['/chamados?status=aberto&status=fechado', '/chamados?prioridade=alta',
    '/chamados?categoria=outra', '/chamados?token=exemplo', 'https://exemplo.invalid/chamados']) {
    assert.equal(rememberTrial(access, draft, path), draft);
  }
  const a = withTrials(access);
  const latest = rememberTrial(access, a, a.tests[2]);
  assert.equal(latest.tests[0], a.tests[2]);
  assert.equal(latest.tests.length, 4);
  assert.equal(availableStep(access, latest), 2);
});

test('as duas missões exigem a comparação correta e preservam entregas antigas', () => {
  for (const [a, correct] of [[access, 1], [alerts, 2]]) {
    const { evidenceChoice, ...legacy } = complete(a);
    assert.equal(evidenceChoice, correct);
    assert.equal(canComplete(a, legacy), true);
    const { completedAt, ...draft } = legacy;
    assert.equal(canComplete(a, draft), false);
    for (const choice of [null, 0, 1, 2])
      assert.equal(canComplete(a, { ...draft, evidenceChoice: choice }), choice === correct);
  }
});

test('a conclusão cita o chamado exato e separa o próximo teste da observação', () => {
  const a = complete(access);
  assert.equal(canComplete(access, { ...a, evidenceChoice: null }), false);
  assert.equal(canComplete(access, { ...a, evidenceChoice: 0 }), false);
  for (const patch of [{ conclusion: 'O chamado 1102 está aberto.' }, { conclusion: '#102' },
    { conclusion: 'a #102' }, { next: ' ' }, { next: '123' }, { next: a.conclusion.toUpperCase() }]) {
    assert.ok(reportHint(access, { ...a, ...patch }));
    assert.equal(canComplete(access, { ...a, ...patch }), false);
  }
  assert.equal(reportHint(access, a), '');
});

test('o Markdown registra quatro testes reproduzíveis e mantém o texto livre em bloco literal', () => {
  for (const a of assignments) {
    const done = complete(a);
    const conclusion = done.conclusion + '\r\n# Título\r\n\r\n<script>exemplo</script>';
    const text = professionalReport(a, { ...done, conclusion });
    assert.ok(text.includes('OpenAPI v' + version));
    assert.ok(text.includes(a.brief) && text.includes(done.next) && text.includes(stamp));
    assert.ok(text.includes('\n    # Título\n    \n    <script>exemplo</script>'));
    assert.equal(text.match(/^### Teste /gm).length, 4);
    assert.equal(text.match(/^    HTTP 200/gm).length, a === access ? 3 : 4);
    for (const { path } of a.trials) {
      const run = resultFor(path);
      assert.ok(text.includes('    GET ' + path + '\n    HTTP ' + run.status));
      assert.ok(text.includes(JSON.stringify(run.body, null, 2).split('\n').map(l => '    ' + l).join('\n')));
    }
    for (const patch of [{ completedAt: undefined }, { step: 2 }, { tests: [] }, { proof: '0' }]) {
      assert.throws(() => professionalReport(a, { ...done, ...patch }), /Conclua/);
    }
  }
});

test('a importação estrita rejeita estados impossíveis e a leitura recupera registros independentes', () => {
  const valid = complete(access);
  for (const patch of [{ tests: [] }, { tests: [...valid.tests, valid.tests[0]] }, { step: -1 }, { step: 1 },
    { contract: null }, { decision: 100 }, { decision: '2' }, { completedAt: 'ontem' }, { proof: '101' },
    { next: 'ab '.repeat(300) }, { conclusion: 'x '.repeat(720) }, { extra: true }]) {
    const broken = { last: 'acesso', records: { acesso: { ...valid, ...patch }, alertas: beginAttempt() } };
    assert.throws(() => parseProfessional(broken, true), /inválida/);
    assert.deepEqual(parseProfessional(broken), { records: { alertas: beginAttempt() } });
  }
  for (const broken of [null, {}, { records: {}, last: 'alertas' }, { records: { outra: valid } },
    { records: {}, unknowable: 0 }, single(access, { ...beginAttempt(), step: 1 })]) {
    assert.throws(() => parseProfessional(broken, true), /inválida/);
  }
});

test('a combinação conserva entregas e usa a preferência para desempatar registros inteiros', () => {
  const ours = single(access, complete(access));
  const copy = single(access, { ...complete(access), next: 'Repetir a busca com outra categoria.' });
  const draft = single(access, withContract(access));
  const second = single(alerts, complete(alerts));
  for (const prefer of [false, true]) {
    assert.deepEqual(mergeProfessional(ours, copy, prefer), prefer ? copy : ours);
    assert.deepEqual(mergeProfessional(ours, draft, prefer), ours);
    assert.deepEqual(mergeProfessional(draft, ours, prefer), ours);
    const combined = mergeProfessional(ours, second, prefer);
    assert.equal(combined.last, prefer ? 'alertas' : 'acesso');
    assert.deepEqual(combined.records, { ...ours.records, ...second.records });
    assert.deepEqual(parseProfessional(combined, true), combined);
  }
});

test('a retomada mantém a última consulta, os rascunhos e a entrega mesmo se a gravação falhar', () => {
  const disk = new Map();
  let blocked = false, signals = 0;
  globalThis.localStorage = {
    getItem: key => disk.get(key) ?? null,
    setItem(key, v) { if (blocked) throw new Error('Sem espaço'); disk.set(key, v); },
  };
  globalThis.window = new EventTarget();
  window.addEventListener(professionalEvent, () => signals++);
  try {
    assert.deepEqual(readProfessional(), { records: {} });
    const active = rememberTrial(alerts, withContract(alerts), alerts.trials[0].path);
    const before = { last: 'alertas', records: { acesso: complete(access), alertas: active } };
    assert.ok(saveProfessional(before));
    assert.deepEqual(readProfessional(), before);
    const partial = { ...withTrials(alerts), step: 2, proof: '#10' };
    const after = { ...before, records: { ...before.records, alertas: partial } };
    blocked = true;
    assert.equal(saveProfessional(after), false);
    assert.ok(failedStorageKeys().includes(professionalKey));
    assert.deepEqual(JSON.parse(disk.get(professionalKey)), before);
    assert.deepEqual(readProfessional(), after);
    blocked = false;
    assert.ok(saveProfessional(after));
    assert.deepEqual(JSON.parse(disk.get(professionalKey)), after);
    assert.equal(signals, 3);
    assert.ok(!failedStorageKeys().includes(professionalKey));
  } finally {
    delete globalThis.window;
    delete globalThis.localStorage;
  }
});
