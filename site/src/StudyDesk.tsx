import { requests } from './data/guidedRequests';
import { evidence, reviewQueue, solved } from './lessonReview';
import { builds } from './data/guidedBuild';
import { reviewFor } from './data/guidedReview';
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, CircleDashed, CircleCheck, Clock3, Code2, FolderOpen, Headset, Play, Terminal } from 'lucide-react';
import { guidedGroups, guidedIds, getGuidedTitle, getGuidedGoal } from './data/guidedCourse';
import { missions } from './data/formation';
import { dueMissions, hasGuidedWork, recommendedLesson, type FormationProgress } from './formationProgress';
import { guidedHref, guidedStepLabels, pathHref, reviewHref } from './GuidedCourse';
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

function CaseHero({ c, desk }: { c: Case; desk: Desk }) {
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

function Start({ progress, desk, c }: { progress: FormationProgress; desk: Desk; c: Case }) {
  const id = recommendedLesson(progress);
  const attempt = id ? progress.lessons[id] : undefined;
  const step = id && builds[id] && attempt?.step === 'explicacao' ? 'Escrever' : guidedStepLabels.find(s => s.id === attempt?.step)?.title;
  const fresh = id === 'I01' && !hasGuidedWork(attempt);
  const requestCount = desk.requests?.length ?? 0;
  if (!id && (requestCount === requests.length || Object.keys(desk.records).length)) return <CaseHero desk={desk} c={c} />;
  const apiStep = requestCount ? 'escrever' : desk.firstNote?.trim() ? 'consultar' : 'inicio';
  const apiTitle = apiStep === 'escrever' ? 'Escreva a próxima consulta' : apiStep === 'consultar' ? 'Combine dois filtros' : 'Faça um pedido à API';
  return <section className="desk-hero" aria-label="Próxima aula">
    <DeskArt label={fresh ? 'Olá!' : id ? 'Aula' : 'API'} tag={id ? 'C#' : 'GET'} />
    <div className="hero-details">
      <div className="desk-meta"><span><Code2 size={16}/>{id ? 'Formação C#' : 'APIs do zero'}</span><i />
        {id ? 'Aula ' + (guidedIds.indexOf(id) + 1) + ' de ' + guidedIds.length : apiStep === 'inicio' ? 'Primeira consulta' : 'Oficina de filtros'}
        {hasGuidedWork(attempt) && step && <><i />{step}</>}
      </div>
      <h1>{fresh ? 'Seu primeiro programa' : id ? getGuidedTitle(id) : apiTitle}</h1>
      <p>{fresh ? 'Faça uma mensagem aparecer na tela e mude uma palavra. Você só precisa deste navegador.' :
        id ? getGuidedGoal(id) : apiStep === 'escrever' ? 'Use o contrato da API e confira se a resposta corresponde ao pedido.' :
          apiStep === 'consultar' ? 'Descubra quais chamados atendem a duas condições ao mesmo tempo.' : 'Peça uma lista de chamados e descubra o que muda quando você escolhe só os que continuam abertos.'}</p>
      <div className="hero-actions">
        <a href={id ? guidedHref(id) : apiHref + '&parte=' + apiStep} className="desk-btn"><Play size={17}/>{fresh ? 'Começar do zero' : hasGuidedWork(attempt) || (!id && apiStep !== 'inicio') ? 'Continuar aula' : 'Começar aula'}</a>
      </div>
    </div>
  </section>;
}

const milestones = [
  'Mostrar uma mensagem e calcular a próxima senha.',
  'Decidir se um atendimento passou do prazo.',
  'Percorrer uma fila e somar os minutos de espera.',
  'Separar a regra que escolhe quais chamados aparecem.'
];
function Roadmap({ progress }: {progress: FormationProgress}) {
  const id = recommendedLesson(progress);
  return <section className="desk-inbox">
    <header className="panel-title"><h2><BookOpen size={20}/> Seu caminho</h2><a href={pathHref} className="desk-link">Ver aulas <ArrowRight size={16}/></a></header>
    <ol className="learning-map" role="list">
      {guidedGroups.map((group, index) => {
        const finished = group.ids.filter(item => progress.lessons[item]?.completedAt).length;
        const current = Boolean(id && group.ids.includes(id));
        const target = current ? id! : group.ids.find(item => !progress.lessons[item]?.completedAt) ?? group.ids[0];
        return <li key={group.title}><a href={guidedHref(target)} aria-current={current ? 'step' : undefined}>
          <span className="map-index">{finished === group.ids.length ? <Check size={17} aria-label="Concluída"/> : index + 1}</span>
          <span><strong>{group.title}</strong><small>{milestones[index]}</small></span>
          <small>{finished} de {group.ids.length}</small>
        </a></li>;
      })}
      <li><a href={apiHref} aria-current={id ? undefined : 'step'}>
        <span className="map-index">5</span><span><strong>APIs do zero</strong><small>Fazer um pedido, conferir a resposta e documentar a consulta.</small></span>
        <ChevronRight size={17}/>
      </a></li>
    </ol>
  </section>;
}

function PracticeLog({ progress }: {progress: FormationProgress}) {
  const count = guidedIds.filter(id => progress.lessons[id]?.completedAt).length;
  const solo = guidedIds.filter(id => evidence(progress.lessons[id]?.review).solo).length;
  const pending = reviewQueue(progress)[0];
  const review = pending && progress.lessons[pending.id]?.review;
  return <section className={'desk-panel lesson-panel practice-log' + (pending ? ' with-review' : '')}>
    <header className="panel-title"><h2><FolderOpen size={19}/> Meu progresso</h2></header>
    <progress aria-label="Aulas de C# praticadas" value={count} max={guidedIds.length} />
    <div className="learning-counts">
      <div><strong>{count} / {guidedIds.length}</strong><small>Aulas praticadas</small></div>
      <div><strong>{solo}</strong><small>{solo === 1 ? 'Aula' : 'Aulas'} com acerto sem pista</small></div>
    </div>
    {pending ? <>
      <small>{pending.reason}</small>
      <h3>{reviewFor(pending.id, 0).skill}</h3>
      <p>Escreva o resultado de outro programa. Se travar, use a pista e tente uma nova versão.</p>
      <a className="desk-link" href={reviewHref(pending.id, Boolean(review && solved(pending.id, review)))}>Abrir revisão <ArrowRight size={16}/></a>
    </> : count ? <>
      <h3>Revisões em dia</h3><p>Depois de um acerto sem pista, volte em um dia para tentar outra versão. Ao acertar de novo em outro dia, a próxima revisão passa para uma semana.</p>
    </> : <>
      <h3>Como estudar</h3>
      <ol className="learning-tips"><li>Experimente o exemplo.</li><li>Escreva o resultado de outro programa.</li><li>Explique o que mudou, mesmo que seja em voz alta.</li></ol>
      <p>Depois de registrar a prática, você pode se testar com um programa diferente.</p>
    </>}
    <a className="desk-link" href={base + '?visao=projeto'}>Ver meu projeto <ArrowUpRight size={16}/></a>
  </section>;
}

export function ProjectCases() {
  const desk = useDesk();
  return <section className="course-project-notes">
    <h2>Minhas investigações de API</h2>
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
    <Start progress={progress} desk={desk} c={c} />
    <div className="desk-columns">
      <Roadmap progress={progress}/>
      <PracticeLog progress={progress}/>
    </div>
    {(next || reviews.length > 0) && <div className="lesson-actions">
      {next && <a className="desk-link" href={pathHref + '&missao=' + next.id}>{mission ? 'Retomar' : 'Praticar'} · {next.title}</a>}
      {reviews.length > 0 && <a className="desk-link" href={pathHref + '&missao=' + reviews[0].id}>Revisar · {reviews[0].title}</a>}
    </div>}
    <details className="lesson-sample optional-cases" open={Boolean(desk.last || desk.firstNote?.trim() || !recommendedLesson(progress))}>
      <summary><Headset size={18}/> Plantão de APIs · {completed} de {cases.length} casos concluídos</summary>
      <div className="inbox-list">{cases.map(item => <CaseLine key={item.id} item={item} desk={desk} />)}</div>
    </details>
    <section className="desk-links" aria-label="Ferramentas de estudo">
      <a href={apiHref + '&parte=consultar'}><Terminal size={19}/><span><strong>Oficina de filtros</strong><small>Monte uma consulta passo a passo.</small></span><ArrowUpRight size={17}/></a>
      <a href={apiHref + '&parte=escrever'}><Code2 size={19}/><span><strong>Escrever uma consulta</strong><small>Use o contrato e confira a resposta.</small></span><ArrowUpRight size={17}/></a>
      <a href={base + '?visao=diagnostico'}><Check size={19}/><span><strong>Já programei antes</strong><small>Diagnóstico opcional de C# e HTTP.</small></span><ArrowUpRight size={17}/></a>
    </section>
  </div>;
}
