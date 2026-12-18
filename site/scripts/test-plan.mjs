import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { loadTypeScript } from './load-typescript.mjs';
const src = name => loadTypeScript(path.resolve('src', name + '.ts'));
const { parseFormation } = src('formationProgress');
const { parsePlan, localDay, minutesFor, budgets } = src('planStorage');
const { buildPlan, planForToday, finished, describe } = src('planSteps');
const { getGuidedLesson, guidedIds } = src('data/guidedCourse');
const { guidedWorkshops } = src('data/guidedWorkshops');
const { requests } = src('data/guidedRequests');
const { assignments, beginAttempt, canComplete } = src('professionalLab');
const { startReview, checkReview } = src('lessonReview');
const { reviewFor } = src('data/guidedReview');
const now = new Date(2026,11,16,23,55);
const yesterday = new Date(now.getTime() - 86400000 * 2).toISOString();
const fresh = (lessons = {}) => ({ progress: parseFormation({ lessons }), adaptive: {},
  professional: { records: {} }, desk: { records: {} }, studio: { lessons: {} } });
const kinds = plan => plan.items.map(i => i.kind);

test('do zero até o editor com dois ritmos e provas distintas', () => {
  const state = fresh();
  const plan = buildPlan(state,25,'csharp',now);
  assert.deepEqual(kinds(plan), ['panel','lesson','explain','studio']);
  assert.deepEqual(kinds(buildPlan(state,10,'csharp',now)), ['panel','lesson']);
  assert.ok(kinds(buildPlan(state,45,'csharp',now)).includes('review'));
  const [panel, practice, explanation, code] = plan.items;
  const count = () => plan.items.filter(i => finished(i,state)).length;
  const attempt = state.progress.lessons.I01 = { panel: { first:'Antes', display:'Antes', message:'Depois' }};
  assert.equal(count(), 0);
  attempt.panel.display = 'Depois';
  assert.equal(finished(panel,state), true);
  attempt.answer = getGuidedLesson('I01').correct;
  attempt.checked = true;
  attempt.prediction = guidedWorkshops.I01.task.output;
  assert.equal(finished(practice,state),false);
  attempt.predictionChecked = true;
  assert.equal(finished(practice,state),true);
  assert.equal(finished(explanation,state),false);
  attempt.completedAt = now.toISOString();
  state.studio.lessons.I01 = { code:'Console.WriteLine("teste");', input:'' };
  assert.equal(finished(code,state),false);
  state.studio.lessons.I01.completedAt = now.toISOString();
  assert.equal(count(),4);
  assert.deepEqual(planForToday(state,parsePlan(plan),now),plan);
});

test('à meia-noite local o plano se renova e preserva a preferência', () => {
  const state = fresh();
  const date = new Date(2026,11,17,0,1);
  assert.equal(localDay(now),'2026-12-16');
  const old = buildPlan(state,10,'apis',now);
  state.desk.firstNote = 'Comparei o 103.';
  const next = planForToday(state,old,date);
  assert.equal(next.day,'2026-12-17');
  assert.equal(next.focus,'apis');
  assert.equal(next.minutes,10);
  assert.deepEqual(kinds(next),['filters','request']);
});

test('uma dificuldade verificada vem primeiro e não reutiliza o acerto antigo', () => {
  const state = fresh({ I01:{ answer:1, checked:true } });
  state.adaptive.I01 = { solvedAt:yesterday, proof:{signal:'practice'} };
  const item = buildPlan(state,25,'csharp',now).items[0];
  assert.equal(item.kind,'reinforce');
  assert.equal(finished(item,state),false);
  state.adaptive.I01.solvedAt = now.toISOString();
  assert.equal(finished(item,state),true);
  assert.ok(!state.progress.lessons.I01.completedAt);
});

test('revisão vencida requer nova evidência e o link inicia outra versão', () => {
  const review = checkReview('I01',{ ...startReview(),text:reviewFor('I01',0).output },Date.parse(yesterday));
  const state = fresh({I01:{completedAt:yesterday,review}});
  const [item] = buildPlan(state,10,'csharp',now).items;
  assert.equal(item.kind,'review');
  assert.equal(finished(item,state),false);
  assert.match(describe(item,state).href,/nova=1/);
  state.progress.lessons.I01.review = checkReview('I01',{...startReview(review),text:reviewFor('I01',1).output},now.getTime());
  assert.equal(finished(item,state),true);
});

test('APIs do registro à consulta com dois filtros e ao relatório', () => {
  const state = fresh();
  const plan = buildPlan(state,25,'apis',now);
  assert.deepEqual(kinds(plan),['note','filters','request','request']);
  state.desk.firstNote='   ';
  assert.equal(finished(plan.items[0],state),false);
  state.desk.firstNote='Consultei os abertos e o 103 saiu.';
  state.desk.firstPredictionChecked=false;
  assert.equal(finished(plan.items[0],state),false);
  state.desk.firstPredictionChecked=true;
  assert.equal(finished(plan.items[0],state),true);
  assert.equal(finished(plan.items[1],state),false);
  state.desk.filtersChecked=true;
  assert.equal(finished(plan.items[1],state),true);
  state.desk.requests=requests.map(r=>r.id);
  assert.ok(plan.items.every(item=>finished(item,state)));
  const work = buildPlan(state,45,'apis',now);
  assert.deepEqual(kinds(work),['contract','queries','analysis','report']);
  const a = assignments[0];
  const attempt = state.professional.records[a.id] = {...beginAttempt(),step:3};
  const checks = () => work.items.map(t => finished(t,state));
  assert.deepEqual(checks(),[false,false,false,false]);
  attempt.contract=a.contract.correct;
  attempt.tests=a.trials.map(t=>t.path);
  assert.deepEqual(checks(),[true,true,false,false]);
  attempt.decision=a.decision.correct;
  attempt.proof=a.proof;
  assert.deepEqual(checks(),[true,true,true,false]);
  attempt.conclusion='O chamado #102 está aberto e é de acesso.';
  attempt.next='Testar a fila vazia.';
  assert.equal(canComplete(a,attempt),false);
  attempt.evidenceChoice=1;
  assert.equal(canComplete(a,attempt),true);
  attempt.completedAt=now.toISOString();
  assert.ok(checks().every(Boolean));
  assert.equal(buildPlan(state,10,'apis',now).items[0].id,assignments[1].id);
});

test('planos são válidos para cada posição da trilha e cabem no tempo', () => {
  for (let index=0;index<=guidedIds.length;index++) {
    const state = fresh(Object.fromEntries(guidedIds.slice(0,index).map(id=>[id,{completedAt:yesterday}])));
    for (const minutes of budgets) for (const focus of ['csharp','apis']) {
      const plan = buildPlan(state,minutes,focus,now);
      assert.deepEqual(parsePlan(plan),plan);
      assert.ok(plan.items.length > 0);
      assert.ok(plan.items.reduce((n,i)=>n+minutesFor(i),0)<=minutes);
      for (const t of plan.items) {
        assert.ok(!finished(t,state));
        assert.match(describe(t,state).href,/^\/base-conhecimento-desenvolvimento\/\?(visao|laboratorio)=/);
      }
    }
  }
});

test('não aceita URLs, datas inválidas, duplicatas nem etapas fora do tema', () => {
  const plan = buildPlan(fresh(),25,'csharp',now);
  for (const invalid of [{day:'2026-02-30'}, {minutes:1}, {focus:'apis'},
    { items: [plan.items[0],plan.items[0]] }, {items:[{kind:'lesson',id:'https://example.invalid/'}]},
    { items:[{kind:'constructor',id:'I01'}]}]) {
    assert.deepEqual(parsePlan({...plan,...invalid}),parsePlan(null));
  }
});
