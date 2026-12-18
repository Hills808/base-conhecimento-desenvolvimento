import { recommendations, readAdaptive, type AdaptiveProgress } from './adaptiveStudy';
import { getGuidedTitle, guidedIds } from './data/guidedCourse';
import { requests } from './data/guidedRequests';
import { reviewFor } from './data/guidedReview';
import { cases } from './data/deskCases';
import { readDesk, type Desk } from './deskProgress';
import { recommendedLesson, type FormationProgress } from './formationProgress';
import { canRecordGuidedPractice } from './guidedPractice';
import { reviewQueue, solved } from './lessonReview';
import { localDay, minutesFor, type Budget, type Focus, type Item, type Kind, type Plan } from './planStorage';
import { assignments, availableStep, beginAttempt, readProfessional, type Professional } from './professionalLab';
import { readStudio, type StudioProgress } from './studioProgress';

export type Study = {
  progress: FormationProgress; desk: Desk; adaptive: AdaptiveProgress; studio: StudioProgress; professional: Professional;
};
export function readStudy(progress: FormationProgress): Study {
  return { progress, desk: readDesk(), adaptive: readAdaptive(), studio: readStudio(), professional: readProfessional() };
}

function newer(date: string | undefined, last?: string) {
  return Boolean(date && (!last || Date.parse(date) > Date.parse(last)));
}

export function finished({ kind, id, previous }: Item, study: Study): boolean {
  const { progress, studio, desk, professional, adaptive } = study;
  const attempt = progress.lessons[id];
  const panel = attempt?.panel;
  switch (kind) {
    case 'panel': return Boolean(panel?.first.trim() && panel.display.trim() && panel.first.trim() !== panel.display.trim());
    case 'lesson': return Boolean(attempt && (attempt.completedAt || canRecordGuidedPractice(id, attempt)));
    case 'explain': return Boolean(attempt?.completedAt);
    case 'studio': return Boolean(studio.lessons[id]?.completedAt);
    case 'review': return newer(attempt?.review?.proofs.at(-1)?.at, previous);
    case 'reinforce': return newer(adaptive[id]?.solvedAt, previous);
    // Legacy notes counted as completed before the extra prediction existed.
    case 'note': return Boolean(desk.firstPredictionChecked !== false && desk.firstNote?.trim());
    case 'filters': return Boolean(desk.filtersChecked || desk.requests?.length);
    case 'request': return Boolean(desk.requests?.includes(id));
    case 'investigation': return Boolean(desk.records[id]?.completedAt);
    case 'report': return Boolean(professional.records[id]?.completedAt);
    default: {
      const job = assignments.find(a => a.id === id);
      return Boolean(job && availableStep(job, professional.records[id] ?? beginAttempt()) >=
        ({contract: 1, queries: 2, analysis: 3})[kind]);
    }
  }
}

// Choose the workload once. Recompute only the checks as the learner progresses.
// A review must produce a new proof, including when an older success is on file.
export function buildPlan(study: Study, minutes: Budget, focus: Focus, now = new Date()): Plan {
  const { progress, studio, professional, adaptive } = study;
  const items: Item[] = [];
  let remaining: number = minutes;
  function add(kind: Kind, id: string, previous?: string) {
    const item = { kind, id, ...(previous ? { previous } : {}) };
    if (finished(item, study) || items.some(i => i.kind === kind && i.id === id)) return true;
    const cost = minutesFor(item);
    if (cost > remaining) return false;
    remaining -= cost;
    items.push(item);
    return true;
  }
  function review(id: string) { return add('review', id, progress.lessons[id]?.review?.proofs.at(-1)?.at); }
  function csharp() {
    const current = recommendedLesson(progress);
    const gaps = recommendations(progress, adaptive);
    const priority = gaps[0];
    if (priority) add('reinforce', priority.id, adaptive[priority.id]?.solvedAt);
    const queue = reviewQueue(progress, now.getTime());
    const pending = queue[0];
    if (pending && !priority && (pending.order < 2 || !current || minutes >= 25)) review(pending.id);
    const unfinished = studio.lastLesson;
    if (unfinished && !studio.lessons[unfinished]?.completedAt && unfinished !== current) add('studio', unfinished);
    const last = guidedIds.find(id => progress.lessons[id]?.completedAt && !studio.lessons[id]?.completedAt);
    if (last && (!current || minutes >= 25)) add('studio', last);
    if (current) {
      if (current === 'I01' && progress.lessons.I01?.answer == null && !progress.lessons.I01?.checked &&
          !progress.lessons.I01?.prediction) add('panel', current);
      if (add('lesson', current) && add('explain', current)) {
        add('studio', current);
        if (!pending && !progress.lessons[current]?.review?.proofs.length) review(current);
      }
    }
    for (const gap of gaps.slice(1,3)) add('reinforce', gap.id, adaptive[gap.id]?.solvedAt);
    for (const due of queue.slice(0, 3)) review(due.id);
    if (!current) {
      for (const id of guidedIds) add('studio', id);
    }
  }
  function apis() {
    const order = [...assignments].sort((a,b) => Number(b.id === professional.last) - Number(a.id === professional.last));
    const open = order.find(a => professional.records[a.id] && !professional.records[a.id].completedAt);
    if (!open) {
      if (!add('note','inicio') || !add('filters','consultar')) return;
      for (const r of requests) if (!add('request', r.id)) return;
    }
    const job = open ?? order.find(a => !professional.records[a.id]?.completedAt);
    if (job) {
      for (const kind of ['contract','queries','analysis','report'] as const) if (!add(kind, job.id)) return;
    } else {
      for (const c of cases) if (!add('investigation', c.id)) return;
    }
  }
  if (focus === 'csharp') csharp(); else apis();
  return { day: localDay(now), minutes, focus, items };
}

export function planForToday(study: Study, stored: Plan, now = new Date()) {
  if (stored.day === localDay(now)) return stored;
  return buildPlan(study, stored.minutes, stored.focus, now);
}

export function describe({kind, id}: Item, study: Study) {
  const index = guidedIds.indexOf(id) + 1;
  const n = '&inicio=' + index;
  const lesson = '?visao=formacao' + n;
  const task = '?visao=simulador&demanda=' + id + '&retomar=1';
  const job = assignments.find(a => a.id === id);
  const review = study.progress.lessons[id]?.review;
  const title = index ? getGuidedTitle(id) : '';
  const attempt = study.progress.lessons[id];
  const readyForPractice = (id === 'I01' && finished({kind:'panel',id},study)) ||
    (attempt?.step === 'explicacao' && !finished({kind:'lesson',id},study));
  const step = (heading: string, description: string, href: string, action: string) =>
    ({ heading, description, href: import.meta.env.BASE_URL + href, action });
  switch (kind) {
    case 'panel': return step('Mude o aviso da biblioteca', 'Mostre o aviso no painel, troque uma palavra e mostre de novo. Repare no que mudou.', lesson + '&parte=exemplo', 'Começar do zero');
    case 'lesson': return step(title, 'Acompanhe o exemplo da aula ' + index + '. Na prática, preveja o que vai aparecer na tela e confira sua resposta.', lesson + (readyForPractice ? '&parte=pratica' : ''), (attempt ? 'Continuar na aula ' : 'Abrir a aula ') + index);
    case 'explain': return step('Explique o que mudou', 'Diga em voz alta o que entrou, o que o programa fez e o que saiu. Registre a prática na aula ' + index + '.', lesson + '&parte=explicacao', 'Registrar na aula');
    case 'studio': return step('Rode seu código em C#', 'Abra o exemplo “' + title + '”, faça a alteração pedida e execute até passar pelos testes.', '?visao=editor' + n, 'Abrir o editor');
    case 'review': return step('Relembre sem consultar', reviewFor(id, 0).skill + '. Preveja a saída de outro programa. Se travar, peça uma pista e tente de novo.', lesson + '&revisao=1' + (review && solved(id, review) ? '&nova=1' : ''), 'Fazer a revisão');
    case 'reinforce': return step('Pratique de outro jeito', reviewFor(id, 0).skill + '. Resolva uma variação curta e confira onde seu raciocínio mudou.', '?visao=reforco' + n, 'Fazer o reforço');
    case 'note': return step('Faça seu primeiro pedido a uma API', 'Busque os chamados, escreva o que mudou e confira a previsão para o pedido dos fechados.', '?laboratorio=apis&parte=inicio', 'Buscar os chamados');
    case 'filters': return step('Combine dois filtros', 'Escolha “aberto” e “rede”. Marque os chamados que atendem às duas condições e execute a consulta para conferir.', '?laboratorio=apis&parte=consultar', 'Experimentar os filtros');
    case 'request': return step(requests.find(r => r.id === id)!.title, 'Combine os dois filtros, preveja quais números devem voltar e confira a consulta.', '?laboratorio=apis&parte=escrever&pedido=' + id, 'Escrever a consulta');
    case 'contract': return step('Leia o pedido · ' + job!.name, 'Descubra no contrato quais filtros você pode enviar. Escolha a resposta e confira sua leitura.', task, 'Abrir a demanda');
    case 'queries': return step('Teste os filtros · ' + job!.name, 'Execute as quatro consultas e compare os resultados antes de tirar uma conclusão.', task, 'Testar as consultas');
    case 'analysis': return step('Confira as evidências', 'Em “' + job!.name + '”, indique o que os testes permitem afirmar e qual resultado prova isso.', task, 'Analisar os resultados');
    case 'report': return step('Entregue seu relatório', 'Registre a conclusão sobre “' + job!.name + '” e o próximo teste. Revise o texto e salve a entrega.', task, 'Escrever o relatório');
    case 'investigation': return step(cases.find(c => c.id === id)!.title, 'Compare os pedidos da bancada e conclua sua investigação com uma evidência.', '?laboratorio=plantao&caso=' + id, 'Investigar o caso');
  }
}
