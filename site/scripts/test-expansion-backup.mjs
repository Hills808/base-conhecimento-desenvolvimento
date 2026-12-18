import assert from 'node:assert/strict';
import path from 'node:path';
import { beforeEach, test } from 'node:test';
import { loadTypeScript } from './load-typescript.mjs';

const disk = new Map();
globalThis.window = new EventTarget();
globalThis.localStorage = {
  getItem: key => disk.get(key) ?? null,
  setItem: (key, value) => disk.set(key, value),
};
const src = name => loadTypeScript(path.resolve('src', name + '.ts'));
const { makeBackup, parseBackup, mergeSection, restoreBackup, backupSummary } = src('studyBackup');
const { studioKey, saveStudio, readStudio, codeLimit, inputLimit } = src('studioProgress');
const { adaptiveKey, readAdaptive, saveAdaptive, startReinforcement, checkReinforcement } = src('adaptiveStudy');
const { reinforcementFor } = src('data/reinforcement');
const { assignments, beginAttempt, professionalKey, saveProfessional, readProfessional } = src('professionalLab');
const { planKey, parsePlan, readPlan } = src('planStorage');
const { guidedIds } = src('data/guidedCourse');
const recoveryKey = 'curva-aberta-backup-recovery-v1';
const copy = data => parseBackup(JSON.stringify({ ...makeBackup(), data }));
const earlier = '2026-12-14T11:00:00.000Z';
const later = '2026-12-16T15:00:00.000Z';
const draft = { code: 'Console.WriteLine(Console.ReadLine());', input: 'Minha primeira consulta' };
const daily = { day: '2026-12-16', minutes: 25, focus: 'csharp', items: [{ kind: 'lesson', id: 'I01' }] };
const [assignment] = assignments;
const report = {
  step: 3, contract: assignment.contract.correct, tests: assignment.trials.map(t => t.path),
  decision: assignment.decision.correct, proof: assignment.proof, completedAt: earlier,
  conclusion: 'O chamado #' + assignment.proof + ' está na lista de acesso.',
  next: 'Verificar o comportamento quando a lista estiver vazia.',
};
const solved = (variant, at) => checkReinforcement('I01', {
  ...startReinforcement(), variant, text: reinforcementFor('I01', variant).output,
}, Date.parse(at));

beforeEach(() => disk.clear());

test('editar só no modo livre preserva o desafio legado, qualquer que seja a preferência', () => {
  assert.ok(saveStudio('I01', draft, false, 'free'));
  const freeOnly = parseBackup(JSON.stringify(makeBackup())).data[studioKey];
  const legacy = { lessons: { I01: { code: 'meu programa', input: 'minha entrada' } } };
  for (const prefer of [true, false]) {
    const merged = mergeSection(studioKey, freeOnly, legacy, prefer);
    assert.deepEqual(merged.lessons.I01, { ...legacy.lessons.I01, freeDraft: draft });
  }
  assert.ok(restoreBackup(copy({ [studioKey]: legacy }), false));
  assert.equal(readStudio().lessons.I01.code, 'meu programa');
  disk.clear();
  assert.ok(saveStudio('I01', draft, false, 'free'));
  assert.ok(saveStudio('I01', { code: '', input: '' }));
  assert.equal(mergeSection(studioKey, readStudio(), legacy, false).lessons.I01.code, '');
});

test('o plano é mantido inteiro e uma cópia sem plano não apaga o plano escolhido', () => {
  const alternative = { ...daily, day: '2026-12-15', items: [{ kind: 'lesson', id: 'I02' }] };
  const backup = copy({ [planKey]: daily });
  assert.equal(backupSummary(backup).plan, daily.day);
  assert.ok(restoreBackup(backup, false));
  assert.deepEqual(readPlan(), daily);
  assert.ok(restoreBackup(copy({ [planKey]: alternative }), false));
  assert.deepEqual(readPlan(), daily);
  assert.ok(restoreBackup(copy({ [planKey]: alternative }), true));
  assert.deepEqual(readPlan(), alternative);
  assert.deepEqual(parseBackup(disk.get(recoveryKey)).data[planKey], daily);
  assert.ok(restoreBackup(copy({ [planKey]: parsePlan(null) }), true));
  assert.deepEqual(readPlan(), alternative);
});

test('a cópia recupera o código, a entrada, os treinos e o relatório em outro navegador', () => {
  assert.ok(saveStudio('I01', draft, true));
  assert.ok(saveAdaptive('I01', solved(0, earlier)));
  assert.ok(saveProfessional({ last: assignment.id, records: { [assignment.id]: report } }));
  const backup = parseBackup(JSON.stringify(makeBackup()));
  const summary = backupSummary(backup);
  assert.equal(summary.deliveries, 2);
  assert.equal(summary.evidence, 2);
  assert.equal(summary.attempts, 1);
  assert.equal(summary.drafts, 1);
  disk.clear();
  assert.ok(restoreBackup(backup, false));
  assert.deepEqual(readAdaptive(), backup.data[adaptiveKey]);
  assert.deepEqual(readStudio(), backup.data[studioKey]);
  assert.deepEqual(readProfessional(), backup.data[professionalKey]);
  assert.deepEqual(readPlan(), backup.data[planKey]);
});

test('a escolha de rascunho não apaga um desafio concluído, mesmo após nova edição', () => {
  const local = { lessons: { I01: draft }, lastLesson: 'I01' };
  const external = { lessons: { I01: { code: 'versão importada', input: '', completedAt: earlier }, I02: draft }, lastLesson: 'I02' };
  for (const preferIncoming of [false, true]) {
    const selected = preferIncoming ? external : local;
    const result = mergeSection(studioKey, local, external, preferIncoming);
    assert.equal(result.lastLesson, selected.lastLesson);
    assert.deepEqual(result.lessons.I01, { ...selected.lessons.I01, completedAt: earlier });
    assert.deepEqual(result.lessons.I02, draft);
  }
  assert.deepEqual(local.lessons.I01, draft);
});

test('a resposta atual e a última prova válida do reforço permanecem separadas', () => {
  const local = solved(0, earlier);
  const external = solved(1, later);
  for (const preferIncoming of [false, true]) {
    const result = mergeSection(adaptiveKey, { I01: local }, { I01: external }, preferIncoming);
    assert.equal(result.I01.text, preferIncoming ? external.text : local.text);
    assert.deepEqual(result.I01.proof, external.proof);
    assert.equal(result.I01.solvedAt, later);
    const previous = mergeSection(adaptiveKey, { I01: external }, { I01: startReinforcement() }, preferIncoming);
    assert.deepEqual(previous.I01.proof, external.proof);
    assert.equal(previous.I01.solvedAt, later);
  }
});

test('uma investigação concluída sempre acompanha suas próprias evidências', () => {
  const full = { records: { [assignment.id]: report } };
  const partial = { records: { [assignment.id]: beginAttempt() } };
  for (const preference of [false, true]) {
    assert.deepEqual(mergeSection(professionalKey, full, partial, preference), full);
    assert.deepEqual(mergeSection(professionalKey, partial, full, preference), full);
  }
});

test('um backup antigo preserva as novas seções e mantém uma cópia anterior à importação', () => {
  const old = makeBackup();
  for (const key of [planKey, studioKey, adaptiveKey, professionalKey]) delete old.data[key];
  saveStudio('I01', draft);
  saveAdaptive('I01', solved(1, later));
  saveProfessional({ records: { [assignment.id]: report } });
  const snapshot = copy(makeBackup().data).data;
  assert.ok(restoreBackup(copy(old.data), true));
  assert.deepEqual(makeBackup().data, snapshot);
  assert.deepEqual(parseBackup(disk.get(recoveryKey)).data, snapshot);
});

test('importações inválidas são rejeitadas antes de gravar e de trocar a cópia de recuperação', () => {
  saveStudio('I01', draft);
  const before = [...disk];
  const drill = solved(0, earlier);
  const invalid = [
    { [adaptiveKey]: { I01: { ...drill, proof: { ...drill.proof, text: 'inválida' } } } },
    { [adaptiveKey]: { I01: { ...drill, signal: 'externo' } } },
    { [studioKey]: { lessons: { I01: { ...draft, code: 'x'.repeat(codeLimit + 1) } } } },
    { [studioKey]: { lessons: { I01: { ...draft, completedAt: 'ontem' } } } },
    { [studioKey]: { lessons: { desconhecida: draft } } },
    { [professionalKey]: { records: { [assignment.id]: { ...report, tests: [] } } } },
    { [planKey]: { ...parsePlan(null), items: [{ href: 'https://example.invalid' }] } },
  ];
  for (const malformed of invalid) assert.throws(() => copy(malformed));
  assert.deepEqual([...disk], before);
});

test('todos os programas, com entradas e acentos no limite, cabem no arquivo para importar', () => {
  for (const id of guidedIds) {
    assert.ok(saveStudio(id, { code: 'á'.repeat(codeLimit), input: 'ô'.repeat(inputLimit) }));
  }
  const file = JSON.stringify(makeBackup(), null, 2);
  assert.ok(Buffer.byteLength(file) < 2_000_000);
  assert.deepEqual(parseBackup(file).data[studioKey], readStudio());
});

test('merge do editor combina modos e mantém o snapshot mais recente separado do rascunho', () => {
  const old = { ...draft, completedAt: earlier };
  const recent = { code: 'aprovado novo', input: 'novo', completedAt: later };
  const local = { lessons: { I01: { ...draft, approved: recent } } };
  const external = { lessons: { I01: { code: 'rascunho externo', input: '', freeDraft: draft, approved: old } } };
  for (const preference of [true, false]) {
    const merged = mergeSection(studioKey, local, external, preference);
    assert.equal(merged.lessons.I01.code, preference ? 'rascunho externo' : draft.code);
    assert.deepEqual(merged.lessons.I01.freeDraft, draft);
    assert.deepEqual(merged.lessons.I01.approved, recent);
    const backup = copy({ [studioKey]: merged });
    assert.deepEqual(backup.data[studioKey], merged);
    assert.ok(restoreBackup(backup, preference));
    assert.deepEqual(readStudio().lessons.I01.approved, recent);
    assert.ok(parseBackup(disk.get(recoveryKey)));
  }
  const invalid = { lessons: { I01: { ...draft, approved: { ...old, input: 'x'.repeat(inputLimit + 1) } } } };
  assert.throws(() => copy({ [studioKey]: invalid }));
});

test('a dificuldade acompanha tentativas alteradas e não volta após aprovação e importação', () => {
  const run = (code, kind) => saveStudio('I01', { code, input: '' }, false, 'challenge', kind);
  const issue = () => readStudio().lessons.I01.difficulty;
  run('a','compiler'); run('a','compiler');
  assert.equal(issue().count,1);
  run('b','output'); run('c','output');
  assert.equal(issue().count,2);
  saveStudio('I01',draft,false,'free');
  assert.equal(issue().count,2);
  const old = parseBackup(JSON.stringify(makeBackup()));
  disk.clear();
  assert.ok(restoreBackup(old,false));
  assert.equal(issue().count,2);
  saveStudio('I01',draft,true);
  assert.ok(restoreBackup(old,true));
  assert.equal(issue(),undefined);
  old.data[studioKey].lessons.I01.difficulty.count = -1;
  assert.throws(() => parseBackup(JSON.stringify(old)));
});

test('restaurar treino preserva as duas edições, aprovação, ajuda e histórico independente', () => {
  const { practiceStorageKey, readPractices, savePractice, checkedPractice } = src('editorPractice');
  const { resumeExercise } = src('editorExercises');
  saveStudio('I01', draft, true);
  saveStudio('I01', {code:'livre',input:''}, false,'free');
  saveStudio('I01', {code:'rascunho',input:''}, false,'challenge','compiler','CS1002: ; expected');
  const entry = resumeExercise('I01',readStudio().lessons.I01.difficulty);
  savePractice('I01',{...entry,help:1,text:'rascunho de treino'});
  const backup = parseBackup(JSON.stringify(makeBackup()));
  disk.clear();
  assert.ok(restoreBackup(backup,false));
  assert.equal(readPractices().I01.text,'rascunho de treino');
  assert.equal(readPractices().I01.help,1);
  assert.equal(readStudio().lessons.I01.code,'rascunho');
  assert.equal(readStudio().lessons.I01.approved.code,draft.code);
  assert.equal(readStudio().lessons.I01.freeDraft.code,'livre');
  const solved = checkedPractice(readPractices().I01,true);
  assert.equal(solved.solo,false);
  const fake = {...solved,solo:true,proof:{...solved.proof,solo:true}};
  assert.throws(()=>copy({[practiceStorageKey]:{I01:fake}}));
  assert.throws(()=>copy({[practiceStorageKey]:{I01:{...entry,text:'x'.repeat(1501)}}}));
  delete backup.data[practiceStorageKey];
  assert.ok(restoreBackup(backup,true));
  assert.equal(readPractices().I01.text,'rascunho de treino');
});

test('estoque preserva o programa aprovado e o rascunho ao combinar cópias', () => {
  const { stockKey, saveStock, readStock } = src('stockProgress');
  const before = makeBackup();
  assert.equal(before.data[stockKey],undefined);
  saveStock('aprovado', true);
  saveStock('editado');
  const file = parseBackup(JSON.stringify(makeBackup()));
  disk.clear();
  assert.ok(restoreBackup(file,false));
  assert.equal(readStock().approved.code,'aprovado');
  assert.equal(readStock().code,'editado');
  saveStock('local');
  restoreBackup(file,false);
  assert.equal(readStock().code,'local');
  restoreBackup(file,true);
  restoreBackup(before,true);
  assert.equal(readStock().code,'editado');
  assert.throws(()=>copy({[stockKey]:{code:'x'.repeat(8001)}}));
});
