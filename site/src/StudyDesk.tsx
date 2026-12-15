import { useState, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, CircleDashed, CircleCheck, Clock3, Code2, FileCode2, FolderOpen, Headset, MessagesSquare, Play, Terminal } from 'lucide-react';
import { guidedGroups, guidedIds, getGuidedTitle, getGuidedGoal, setupLesson, getGuidedLesson } from './data/guidedCourse';
import { missions } from './data/formation';
import { dueMissions, hasGuidedWork, recommendedLesson, type FormationProgress } from './formationProgress';
import { guidedHref, guidedStepLabels, pathHref } from './GuidedCourse';
import { cases, team, type Case } from './data/deskCases';
import { suggestedCase, type Desk } from './deskProgress';
import useDesk from './useDesk';
import DeskArt from './DeskArt';
import './desk.css';

import { apiHref, caseHref, caseNumber, Portrait } from './deskLinks';

const base = import.meta.env.BASE_URL;
function CaseLine({ item, desk }: { item: Case; desk: Desk }) {
  const record = desk.records[item.id];
  const person = team[item.sender];
  return <a className="desk-line" href={caseHref(item)}>
    <Portrait id={item.sender} />
    <span><small>{person.name} · {person.role}</small><strong>{item.title}</strong></span>
    <span className="line-meta">{record?.completedAt ? <><CircleCheck size={16} /> Concluído</> : record ? <><CircleDashed size={16}/> Em curso</> : <><Clock3 size={15} /> {item.minutes} min</>}</span>
    <ChevronRight size={18}/>
  </a>;
}

function Hero({ c, desk }: { c: Case; desk: Desk }) {
  const activity = desk.records[c.id];
  return <section className="desk-hero" aria-label="Investigação em destaque">
    <DeskArt label={['#102', '400?', 'alta?'][cases.indexOf(c)]} />
    <div className="hero-details">
      <div className="desk-meta"><span><Headset size={16} /> Plantão de APIs</span><i /> Caso {caseNumber(c)} <i /> <Clock3 size={15} /> {c.minutes} min</div>
      <h1>{c.title}</h1>
      <p>{c.brief}</p>
      <div className="hero-actions">
        <a href={caseHref(c)} className="desk-btn"><Play size={17} />{activity?.completedAt ? 'Rever investigação' : activity ? 'Retomar investigação' : 'Investigar caso'}</a>
        <a href={apiHref} className="desk-btn quiet"><BookOpen size={17} /> APIs do zero</a>
      </div>
    </div>
  </section>;
}

function ContinueLesson({ progress, children }: {progress: FormationProgress; children?: ReactNode}) {
  const id = recommendedLesson(progress);
  const attempt = id ? progress.lessons[id] : undefined;
  const group = guidedGroups.find(group => id && group.ids.includes(id));
  const step = guidedStepLabels.find(s => s.id === attempt?.step);
  const started = Object.values(progress.lessons).some(hasGuidedWork);
  const example: { code: string; output: string; input?: string } | undefined = id ? (id === setupLesson.id ? setupLesson : getGuidedLesson(id)) : undefined;
  const [show, setShow] = useState(false);
  const count = guidedIds.filter(item => progress.lessons[item]?.completedAt).length;
  return <section className="desk-panel lesson-panel">
    <header className="panel-title"><h2><Code2 size={20} /> Formação C#</h2><small>{count} de {guidedIds.length} aulas</small></header>
    <progress aria-label="Aulas de C# praticadas" value={count} max={guidedIds.length} />
    {group && id && <small>{group.title} · Aula {group.ids.indexOf(id) + 1} de {group.ids.length}</small>}
    <h3>{id ? getGuidedTitle(id) : 'Trilha praticada'}</h3>
    <p>{id ? getGuidedGoal(id) : 'Revisite os exemplos ou abra as práticas extras de C# e HTTP.'}</p>
    {hasGuidedWork(attempt) && step && <p>Você parou em <b>{step.title}</b>.</p>}
    <div className="lesson-actions">
      <a href={id ? guidedHref(id) : pathHref} className="desk-btn">{id ? started ? 'Continuar aula' : 'Começar do zero' : 'Rever a trilha'} <ArrowRight size={17} /></a>
      {id && <a href={pathHref}>Ver trilha</a>}
    </div>
    {example && <details className="lesson-sample">
      <summary><FileCode2 size={16}/> Espiar o código da aula</summary>
      <pre><code>{example.code}</code></pre>
      {example.input !== undefined && <p>Entrada <code>{JSON.stringify(example.input)}</code></p>}
      <button type="button" aria-expanded={show} onClick={() => setShow(!show)}>{show ? 'Ocultar saída' : 'Ver saída esperada'}</button>
      {show && <pre><code>{example.output}</code></pre>}
    </details>}
    {children}
  </section>;
}

export function ProjectCases() {
  const desk = useDesk();
  return <section className="course-project-notes">
    <h2>Minhas investigações de API</h2>
    {desk.firstNote?.trim() && <><a className="course-text-link" href={apiHref + '&parte=documentar'}>Minha primeira consulta</a><p className="formation-saved-note">{desk.firstNote}</p></>}
    <ul className="course-links" role="list">{cases.map(c => {
      const record = desk.records[c.id];
      return <li key={c.id}>
        <a href={caseHref(c)}>{c.title} <ArrowUpRight size={16} /></a>
        <small> · {record?.completedAt ? 'Concluído · baixar relatório no caso' : record ? 'Em andamento' : 'Abrir caso'}</small>
        {record?.note.trim() && <p className="formation-saved-note">{record.note}</p>}
      </li>;
    })}</ul>
  </section>;
}

export default function StudyDesk({ progress }: {progress: FormationProgress}) {
  const desk = useDesk();
  const c = suggestedCase(desk);
  const completed = cases.filter(i => desk.records[i.id]?.completedAt).length;
  const reviews = dueMissions(progress);
  const mission = missions.find(m => m.id === progress.last && progress.attempts[m.id] && !progress.attempts[m.id].completedAt);
  const next = mission ?? (!recommendedLesson(progress) && missions.find(m => !progress.attempts[m.id]?.completedAt));
  return <div className="desk today-desk">
    <Hero c={c} desk={desk} />
    <div className="desk-columns">
      <section className="desk-inbox">
        <header className="panel-title"><h2><MessagesSquare size={20}/> Chamados da equipe</h2><small>{completed} de {cases.length} concluídos</small></header>
        <div className="inbox-list">{cases.map(item => <CaseLine key={item.id} item={item} desk={desk} />)}</div>
      </section>
      <ContinueLesson progress={progress}>
        {next && <a className="desk-link" href={pathHref + '&missao=' + next.id}>{mission ? 'Retomar' : 'Praticar'} · {next.title}</a>}
        {reviews.length > 0 && <a className="desk-link" href={pathHref + '&missao=' + reviews[0].id}>Revisar · {reviews[0].title}</a>}
      </ContinueLesson>
    </div>
    <section className="desk-links" aria-label="Ferramentas de estudo">
      <a href={apiHref + '&parte=consultar'}><Terminal size={19}/><span><strong>Oficina de filtros</strong><small>Monte uma consulta passo a passo.</small></span><ArrowUpRight size={17}/></a>
      <a href={base + '?visao=projeto'}><FolderOpen size={19}/><span><strong>Meu projeto</strong><small>Releia as suas explicações.</small></span><ArrowUpRight size={17}/></a>
      <a href={base + '?visao=diagnostico'}><Check size={19}/><span><strong>Por onde começar?</strong><small>Faça o diagnóstico de C# e HTTP.</small></span><ArrowUpRight size={17}/></a>
    </section>
  </div>;
}
