import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronRight, Terminal, BriefcaseBusiness, Dumbbell, Network } from 'lucide-react';
import LessonArt from './LessonArt';
import { requests } from './data/guidedRequests';
import { reviewQueue, solved } from './lessonReview';
import { reviewFor } from './data/guidedReview';
import { guidedIds, getGuidedTitle, getGuidedGoal } from './data/guidedCourse';
import { missions } from './data/formation';
import { dueMissions, hasGuidedWork, recommendedLesson, type FormationProgress } from './formationProgress';
import { guidedHref, pathHref, reviewHref } from './GuidedCourse';
import { cases } from './data/deskCases';
import { suggestedCase, type Desk } from './deskProgress';
import { apiHref, caseHref, caseNumber } from './deskLinks';
import useDesk from './useDesk';
import { recommendations } from './adaptiveStudy';
import { describe, finished, planForToday, readStudy } from './planSteps';
import { readPlan } from './planStorage';
import DeskArt from './DeskArt';
import './desk.css';

function nextActivity(lesson: string | undefined, progress: FormationProgress, desk: Desk) {
  if (lesson) {
    const resume = hasGuidedWork(progress.lessons[lesson]);
    const first = lesson === 'I01' && !resume;
    return {
      first,
      label: 'Aula ' + (guidedIds.indexOf(lesson) + 1) + (resume ? ' em andamento' : ' de C#'),
      title: getGuidedTitle(lesson),
      description: first ? 'Escreva uma mensagem e veja o resultado na hora. Sem instalar nada.' : getGuidedGoal(lesson),
      href: guidedHref(lesson),
      action: first ? 'Começar do zero' : resume ? 'Continuar aula' : 'Começar aula',
    };
  }
  const requestCount = desk.requests?.length ?? 0;
  if (requestCount === requests.length || Object.keys(desk.records).length) {
    const item = suggestedCase(desk);
    const activity = desk.records[item.id];
    return {
      label: 'Plantão de APIs · Caso ' + caseNumber(item),
      title: item.title, description: item.brief, href: caseHref(item),
      action: activity?.completedAt ? 'Rever investigação' : activity ? 'Retomar investigação' : 'Investigar caso',
    };
  }
  const step = requestCount ? 'escrever' : desk.firstNote?.trim() ? 'consultar' : 'inicio';
  return {
    label: 'APIs do zero',
    title: step === 'escrever' ? 'Escreva a próxima consulta' : step === 'consultar' ? 'Combine dois filtros' : 'Faça um pedido à API',
    description: step === 'escrever' ? 'Use o contrato da API e confira se a resposta corresponde ao pedido.' :
      step === 'consultar' ? 'Descubra quais chamados atendem a duas condições ao mesmo tempo.' :
      'Peça uma lista de chamados e descubra o que muda quando você escolhe só os que continuam abertos.',
    href: apiHref + '&parte=' + step, action: step === 'inicio' ? 'Começar aula' : 'Continuar aula',
  };
}

const previewLength = 3;
function LessonPreview({ progress, current }: { progress: FormationProgress; current: string }) {
  const start = Math.min(guidedIds.indexOf(current), guidedIds.length - previewLength);
  const completed = guidedIds.filter(id => progress.lessons[id]?.completedAt).length;
  return <section className="lesson-preview">
    <header><h2>Minha trilha</h2>
      <span className="desk-progress">{completed} de {guidedIds.length} aulas</span>
      <a href={pathHref}>Ver trilha completa <ChevronRight size={17}/></a>
    </header>
    <ol role="list" start={start + 1}>
      {guidedIds.slice(start, start + previewLength).map((id, i) => {
        const done = progress.lessons[id]?.completedAt;
        return <li key={id}>
          <a href={guidedHref(id)}>
            <LessonArt index={i} />
            <span><small>Aula {String(start + i + 1).padStart(2, '0')}{done && <><Check size={16}/>Praticada</>}</small>
              <strong>{getGuidedTitle(id)}</strong></span>
            <ChevronRight size={19} aria-hidden="true"/>
          </a>
        </li>;
      })}
    </ol>
  </section>;
}

export function ProjectCases() {
  const desk = useDesk();
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (location.hash !== '#investigacoes' || !panel.current) return;
    panel.current.open = true;
    panel.current.scrollIntoView({ block: 'start' });
    panel.current.querySelector('summary')?.focus({ preventScroll: true });
  }, []);
  return <details ref={panel} className="course-disclosure" id="investigacoes">
    <summary>Minhas investigações de API</summary>
    <p><a href={apiHref + '&parte=escrever'}>Escrever consultas à mão</a> · {desk.requests?.length ?? 0} de {requests.length} pedidos conferidos na simulação</p>
    {Boolean(desk.requests?.length) && <details className="course-disclosure"><summary>Rever as consultas que resolvi</summary>
      {requests.filter(r => desk.requests?.includes(r.id)).map(r => <div key={r.id}><h3>{r.title}</h3>
        <p><code>GET {r.path}</code></p><p>{r.explain}</p></div>)}
    </details>}
    {desk.firstNote?.trim() && <><a className="course-text-link" href={apiHref + '&parte=documentar'}>Minha primeira consulta</a><p className="formation-saved-note">{desk.firstNote}</p></>}
    <ul className="course-links" role="list">{cases.map(c => {
      const record = desk.records[c.id];
      return <li key={c.id}>
        <a href={caseHref(c)}>{c.title} <ArrowUpRight size={16} /></a>
        <small> · {record?.completedAt ? 'Concluído · baixar relatório no caso' : record ? 'Em andamento' : 'Abrir caso'}</small>
        {record?.note.trim() && <p className="formation-saved-note">{record.note}</p>}
      </li>;
    })}</ul>
  </details>;
}

export default function StudyDesk({ progress }: {progress: FormationProgress}) {
  const desk = useDesk();
  const lesson = recommendedLesson(progress);
  const study = readStudy(progress);
  const difficulty = recommendations(progress,study.adaptive)[0];
  const saved = readPlan();
  const plan = saved.day ? planForToday(study, saved) : undefined;
  const current = plan?.items.find(item => !finished(item,study));
  const nextStep = current && describe(current,study);
  const activity = nextStep && current.kind !== 'panel'
    ? { first:false, label: 'Plano de hoje · ' + (plan?.focus === 'apis' ? 'APIs no trabalho' : 'C# do zero'),
        title:nextStep.heading, description:nextStep.description, href:nextStep.href, action:nextStep.action }
    : plan?.focus === 'apis'
      ? { first:false, label: 'Plano de hoje · APIs no trabalho', title: 'Seu estudo de APIs',
          description: 'Veja o que concluiu, escolha outra atividade de APIs ou encerre por hoje.',
          href: import.meta.env.BASE_URL + '?visao=plano', action: 'Continuar estudo de APIs' }
      : nextActivity(lesson, progress, desk);
  const gap = current?.kind === 'reinforce' || (current && plan?.focus === 'apis') ? undefined : difficulty;
  const pending = current ? undefined : reviewQueue(progress)[0];
  const review = pending && progress.lessons[pending.id]?.review;
  const reviews = dueMissions(progress);
  const resumeCase = lesson && desk.last && cases.find(item => item.id === desk.last && !desk.records[item.id]?.completedAt);
  const mission = missions.find(m => m.id === progress.last && progress.attempts[m.id] && !progress.attempts[m.id].completedAt);
  const next = mission ?? (!lesson && missions.find(m => !progress.attempts[m.id]?.completedAt));
  return <div className="desk today-desk">
    <section className="desk-hero" aria-label="Próxima atividade">
      <div className="desk-welcome">
        <div className="lesson-label"><BookOpen size={18}/>{activity.first ? 'Aula 1 · Primeiros passos' : activity.label}</div>
        {activity.first ? <h1 className="first-program">Seu primeiro<br/> programa em <span>C#
          <svg viewBox="0 0 100 12" aria-hidden="true"><path d="M3 10Q39 -3 95 3Q103 5 96 7Q47 5 5 12Q0 12 3 10Z"/></svg></span></h1>
          : <h1>{activity.title}</h1>}
        <p>{activity.description}</p>
        <div className="desk-start">
          <a className="begin-study" href={activity.href}>{activity.action}<ArrowRight size={21}/></a>
          {activity.href !== import.meta.env.BASE_URL + '?visao=plano' && <a className="desk-link" href={import.meta.env.BASE_URL + '?visao=plano'}><CalendarDays size={19}/>{plan ? 'Ver plano de hoje' : 'Planejar meu estudo'}</a>}
        </div>
      </div>
      <DeskArt />
    </section>
    {(gap || pending || next || resumeCase || reviews.length > 0) && <section className="study-reminders" aria-label="Para retomar">
      {gap && <a href={import.meta.env.BASE_URL + '?visao=reforco&inicio=' + (guidedIds.indexOf(gap.id) + 1)}>
        Reforçar · {gap.skill} <ArrowRight size={17}/>
      </a>}
      {!gap && pending && <a href={reviewHref(pending.id, Boolean(review && solved(pending.id, review)))}>
        {pending.reason} · {reviewFor(pending.id, 0).skill} <ArrowRight size={17}/>
      </a>}
      {resumeCase && <a href={caseHref(resumeCase)}>Retomar investigação · {resumeCase.title}</a>}
      {next && <a href={pathHref + '&missao=' + next.id}>{mission ? 'Retomar' : 'Praticar'} · {next.title}</a>}
      {reviews.length > 0 && <a href={pathHref + '&missao=' + reviews[0].id}>Revisar · {reviews[0].title}</a>}
    </section>}
    {lesson && plan?.focus !== 'apis' ? <LessonPreview progress={progress} current={lesson}/> :
      <section className="lesson-preview">
        <header><h2>Plantão de APIs</h2><a href={apiHref}>Aulas de API <ChevronRight size={17}/></a></header>
        <ol role="list">{cases.map((item,i) => <li key={item.id}><a href={caseHref(item)}>
          <LessonArt index={i}/>
          <span><small>Caso {caseNumber(item)}{desk.records[item.id]?.completedAt ? ' · Concluído' : ''}</small>
            <strong>{item.title}</strong></span>
          <ChevronRight size={19} aria-hidden="true"/>
        </a></li>)}</ol>
      </section>}
    <nav className="quick-practice" aria-label="Acesso rápido à prática">
      <a href={import.meta.env.BASE_URL + '?visao=editor'}><Terminal size={19}/>Editor de C#</a>
      <a href={import.meta.env.BASE_URL + '?visao=reforco'}><Dumbbell size={19}/>Treino de reforço</a>
      <a href={apiHref}><Network size={19}/>APIs do zero</a>
      <a href={import.meta.env.BASE_URL + '?visao=simulador'}><BriefcaseBusiness size={19}/>Simulador de trabalho</a>
    </nav>
  </div>;
}
