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
test('backup recupera as duas respostas do reforço e recusa evidência inconsistente', () => {
  const id = 'I06';
  const first = checkReinforcement(id, { ...startReinforcement(), help: 1,
    text: reinforcementFor(id, 0).output }, Date.parse(earlier));
  const second = checkReinforcement(id, { ...startReinforcement(first),
    text: reinforcementFor(id, 1).output }, Date.parse(later));
  saveAdaptive(id, second);
  const backup = parseBackup(JSON.stringify(makeBackup()));
  disk.clear();
  restoreBackup(backup, true);
  assert.deepEqual(readAdaptive()[id], second);
  second.proof.afterHelp.variant = second.variant;
  assert.throws(() => copy({ [adaptiveKey]: { [id]: second } }), /inválidos/);
  assert.equal(readAdaptive()[id].proof.afterHelp.at, earlier);
});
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

test('casos pessoais seguem o contrato, inclusive nos limites e na ordem recebida', () => {
  const { expectedFor } = src('personalCases');
  for(const {input,output} of src('stockChallenge').stockCases) assert.equal(expectedFor(input,false),output);
  for(const {input,output} of src('billingChallenge').billingCases) assert.equal(expectedFor(input,true),output);
  assert.equal(expectedFor('0\n0',false),'200 saldo=0');
  assert.equal(expectedFor('9 aberto 31\n2 aberto 30\n4 pago 65\n1 aberto 42',true),'200 [9,1]');
  for(const input of ['', '1\n', '-1\n1', '01\n2', '1.5\n2', '2\n3\n4']) assert.equal(expectedFor(input,false),undefined);
  for(const input of ['', '0 pago 2','2 aberto 3\n2 pago 3','x pago 7','1 pago -2','1 outro 90']) assert.equal(expectedFor(input,true),undefined);
});

test('cobrança e estoque têm históricos independentes e retomam seis casos sem apagar o código', () => {
  const { billingKey } = src('personalCases');
  const { stockKey, saveStock, saveCase, readStock } = src('stockProgress');
  saveStock('programa',true,billingKey);
  saveStock('editado',false,billingKey);
  for(let i=0;i<8;i++)saveCase(stockKey,{input:i+'\n1',prediction:'200 saldo=1'});
  saveCase(billingKey,{input:'7 pago 11',prediction:'200 []'});
  const copy = parseBackup(JSON.stringify(makeBackup()));
  disk.clear();
  saveStock('local');
  assert.ok(restoreBackup(copy,true));
  assert.equal(readStock().code,'local');
  assert.equal(readStock().cases.length,6);
  assert.equal(readStock().cases[0].input,'7\n1');
  assert.equal(readStock(billingKey).code,'editado');
  assert.equal(readStock(billingKey).approved.code,'programa');
  assert.equal(readStock(billingKey).cases.length,1);
  copy.data[billingKey].cases[0].input='1\n2';
  assert.throws(()=>parseBackup(JSON.stringify(copy)));
});

test('cópias com entradas repetidas ou linhas ocultas são rejeitadas sem alterar o histórico', () => {
  const { stockKey, saveCase, readStock } = src('stockProgress');
  const item = {input:'1\n2',prediction:'200 saldo=1'};
  saveCase(stockKey,item);
  for(const cases of [[item,{...item,prediction:'200 saldo=0'}],[{...item,input:'\n1\n2'}],[{...item,input:'1\n2\n'}]]) {
    assert.throws(()=>copy({[stockKey]:{cases}}));
    assert.deepEqual(readStock().cases,[item]);
  }
});

test('chamado 1042 preserva entrega e separa o diagnóstico dos editores antigos', () => {
  const { freshIncident, incidentKey, readIncident, saveIncident } = src('incidentProgress');
  const { incidentCases, incidentStarter } = src('incidentData');
  const { expectedFor } = src('personalCases');
  for(const t of incidentCases) assert.equal(expectedFor(t.input,true),t.output);
  const initial = freshIncident();
  for (const patch of [{passed:true},{submitted:true},{hypothesis:1},{code:'sem diagnóstico'}])
    assert.throws(()=>copy({[incidentKey]:{...initial,...patch}}));
  const done = {...initial,code:incidentStarter.replace('||','&&'),reproduced:true,hypothesis:1,passed:true,submitted:true,explanation:'Teste com #701.'};
  saveIncident(done);
  const backup = parseBackup(JSON.stringify(makeBackup()));
  disk.clear();
  assert.ok(restoreBackup(backup,false));
  assert.deepEqual(readIncident(),done);
  assert.equal(backupSummary(backup).deliveries,1);
  assert.equal(readStudio().lastLesson,undefined);
});
