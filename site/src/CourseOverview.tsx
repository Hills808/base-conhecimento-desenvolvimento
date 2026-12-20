import SkillMap from './SkillMap';
import { builds } from './data/guidedBuild';
import StudyCode from './StudyCode';
import { evidence, solved } from './lessonReview';
import { reviewFor } from './data/guidedReview';
import type { ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { getGuidedTitle, guidedGroups, guidedIds } from './data/guidedCourse';
import { missions } from './data/formation';
import { recommendedLesson, type FormationProgress } from './formationProgress';
import { guidedHref, pathHref, reviewHref } from './GuidedCourse';
import { readStudio } from './studioProgress';
import { readPractices } from './editorPractice';
import { readAdaptive, recommendations, retryingAfterHelp } from './adaptiveStudy';
import { assignments, readProfessional } from './professionalLab';
import StudyDesk, { ProjectCases } from './StudyDesk';

const missionHref = (id: string) => pathHref + '&missao=' + id;
const base = import.meta.env.BASE_URL;

function GroupProgress({ ids, title, progress }: { ids: string[]; title: string; progress: FormationProgress }) {
  const practiced = ids.filter(id => progress.lessons[id]?.completedAt).length;
  if (!practiced) return <span className="course-unit-progress">{ids.length} aulas</span>;
  return (
    <span className="course-unit-progress">
      <span>{practiced} de {ids.length} praticadas</span>
      <progress aria-label={'Aulas praticadas em ' + title} value={practiced} max={ids.length} />
    </span>
  );
}

function Path({ progress }: { progress: FormationProgress }) {
  const current = recommendedLesson(progress);
  const started = Object.keys(progress.lessons).length > 0;
  return (
    <section className="formation course-overview">
      <header className="course-intro course-path-heading">
        <div><h1>Minha trilha de C#</h1>
          <p>{started ? 'Continue de onde parou ou escolha uma aula para rever.' : guidedIds.length + ' aulas para ir da primeira mensagem aos seus próprios programas.'}</p>
        </div>
        {started && <GroupProgress title="toda a trilha" ids={guidedIds} progress={progress} />}
      </header>
      {started && <a className="course-text-link path-resume" href={current ? guidedHref(current) : base + '?laboratorio=apis'}>
        {current ? 'Próxima aula · ' + getGuidedTitle(current) : 'Começar APIs do zero'} <ArrowUpRight size={16}/>
      </a>}
      <a className="map-jump course-text-link" href="#competencias">Ver mapa de competências ↓</a>
      <div className="path-layout"><div>
      <div className="course-path">
        {guidedGroups.map((group, index) => (
          <details className="course-unit" key={group.title} open={current ? group.ids.includes(current) : index === 0}>
            <summary>
              <span className="course-unit-title">{group.title}</span>
              <GroupProgress title={group.title} ids={group.ids} progress={progress} />
            </summary>
            <div className="course-unit-content">
              <p>{group.description}</p>
              <ol className="course-lesson-list" role="list">
                {group.ids.map(id => {
                  const practiced = Boolean(progress.lessons[id]?.completedAt);
                  return (
                    <li key={id}>
                      <a href={guidedHref(id)} aria-current={id === current ? 'step' : undefined}>
                        <span className={'course-lesson-index' + (practiced ? ' is-practiced' : '')} aria-hidden="true">
                          {practiced ? <Check size={16} strokeWidth={2.5} /> : guidedIds.indexOf(id) + 1}
                        </span>
                        <strong>{getGuidedTitle(id)}</strong>
                        {practiced && <small>{progress.lessons[id].setupMode === 'read' && !progress.lessons[id].review?.proofs.length ? 'Leitura' : evidence(progress.lessons[id].review).label}</small>}
                        {id === current && <small>Próxima aula</small>}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          </details>
        ))}
      </div>
      <details className="course-disclosure">
        <summary>Práticas extras de C# e HTTP</summary>
        <ul className="course-links">{missions.map(mission => (
          <li key={mission.id}><a href={missionHref(mission.id)}>{mission.title}</a>{progress.attempts[mission.id]?.completedAt && <small> · Prática registrada</small>}</li>
        ))}</ul>
        <p><a href={base + '?visao=diagnostico'}>Fazer o diagnóstico de C# e HTTP</a></p>
      </details>
      <details className="course-disclosure">
        <summary>O que vem depois</summary>
        <a className="course-text-link" href={base + '?laboratorio=apis'}>Aprender a consultar uma API do zero <ArrowUpRight size={16} /></a>
        <p>Depois de filtrar uma fila de objetos em C#, peça a lista a uma API. Compare a resposta com a sua previsão e tente reproduzir a consulta no Bruno. No Plantão de APIs, use o que descobriu para investigar um chamado.</p>
        <p><a href={base + '?visao=biblioteca'}>Consultar a biblioteca por assunto</a></p>
      </details>
      </div><SkillMap progress={progress} /></div>
    </section>
  );
}

export function StudyProject({ progress, children }: { progress: FormationProgress; children: ReactNode }) {
  const practiced = guidedIds.filter(id => progress.lessons[id]?.completedAt || progress.lessons[id]?.review?.proofs.length);
  const current = recommendedLesson(progress);
  const solo = practiced.filter(id => evidence(progress.lessons[id]?.review).solo).length;
  const later = practiced.filter(id => evidence(progress.lessons[id]?.review).later).length;
  const notes = guidedIds.filter(id => progress.lessons[id]?.note.trim());
  const studio = readStudio();
  const exercises = readPractices();
  const adaptive = readAdaptive();
  const professional = readProfessional();
  const savedCode = guidedIds.filter(id => studio.lessons[id]);
  const approved = savedCode.filter(id => studio.lessons[id].approved).length;
  const drills = guidedIds.filter(id => adaptive[id]?.proof);
  const gaps = recommendations(progress, adaptive);
  const repairs = guidedIds.filter(id => progress.lessons[id]?.repairCode !== undefined);
  const pending = savedCode.filter(id => studio.lessons[id].difficulty)
    .sort((a,b) => studio.lessons[b].difficulty!.count - studio.lessons[a].difficulty!.count);
  const nextSkill = pending[0] ?? gaps[0]?.id;
  const trained = (id: string) => exercises[id]?.solvedAt && Date.parse(exercises[id].signal) === Date.parse(studio.lessons[id]?.difficulty?.at ?? '');
  const retry = nextSkill && trained(nextSkill);
  const trainLink = (id: string) => base + '?visao=reforco&inicio=' + (guidedIds.indexOf(id)+1) + (studio.lessons[id]?.difficulty ? '&origem=editor' : '');
  const skillName = (id: string) => studio.lessons[id]?.difficulty?.kind === 'compiler' ? 'Corrigir uma falha de compilação' : reviewFor(id,0).skill;
  return (
    <section className="formation course-overview course-project">
      <header className="course-intro">
        <h1>Meu projeto</h1>
        <p>Aqui ficam os programas que você criou e as suas explicações.</p>
      </header>
      <section className="course-project-notes">
        <h2>Competências e autonomia</h2>
        <p>{approved} {approved === 1 ? 'desafio' : 'desafios'} com código aprovado · {solo} {solo === 1 ? 'revisão' : 'revisões'} sem pista · {later} {later === 1 ? 'acerto repetido' : 'acertos repetidos'} em outro dia.</p>
        {nextSkill ? <a className="course-text-link" href={retry ? base + '?visao=editor&inicio=' + (guidedIds.indexOf(nextSkill)+1) : trainLink(nextSkill)}>{retry ? 'Aplicar no editor' : 'Treinar agora'} · {skillName(nextSkill)}</a>
          : <p>Ao conferir seus programas, você verá aqui o que vale praticar novamente.</p>}
        <details className="course-disclosure"><summary>Ver as 24 competências e o próximo exercício</summary>
          <p>Falhas seguidas do mesmo tipo contam quando você altera o programa ou a entrada. Um acerto no editor encerra a sequência. A revisão sem pista é medida separadamente.</p>
          <ul className="course-links">{guidedIds.map((id,i) => {
            const lesson = studio.lessons[id];
            const issue = lesson?.difficulty;
            const review = evidence(progress.lessons[id]?.review);
            return <li key={id}><div>
              <a href={base + '?visao=editor&inicio=' + (i+1)}>{i+1}. {reviewFor(id,0).skill}</a>
              <small>{lesson?.approved ? 'Código aprovado' : lesson?.completedAt ? 'Conclusão antiga' : lesson && !lesson.challengeUntouched ? 'Em prática' : 'Sem execução registrada'} · {progress.lessons[id]?.review?.proofs.length ? review.label : 'Sem revisão confirmada'}</small>
              {exercises[id]?.proof && <small>Último treino do editor · {exercises[id].proof!.solo ? 'Acerto sem pista' : 'Acerto com pista'}</small>}
              {issue && <p>{issue.count} {issue.kind === 'compiler' ? (issue.count === 1 ? 'falha de compilação' : 'falhas de compilação') : (issue.count === 1 ? 'divergência de saída' : 'divergências de saída')} · <a href={trainLink(id)}>{trained(id) ? 'Rever treino' : 'Praticar em outro exemplo'}</a></p>}
            </div></li>;
          })}</ul>
        </details>
      </section>
      {!practiced.length ? <section className="project-start">
        <div>
          <h2>Painel de senhas</h2>
          <p>Comece mostrando um aviso na tela. Depois, faça o painel chamar a próxima pessoa da fila.</p>
          <a href={guidedHref(current ?? 'I01')} className="formation-primary">
            {current && progress.lessons[current] ? 'Continuar aula' : 'Abrir a primeira aula'} <ArrowRight size={18}/>
          </a>
        </div>
        <div className="project-sample" aria-hidden="true">
          <span>Senha</span><strong>009</strong>
        </div>
      </section> : <section className="course-project-notes">
        <h2>O que já consegui fazer</h2>
        <p>{solo} de {guidedIds.length} aulas com acerto sem pista na revisão. Em {later}, você repetiu o acerto em outra versão com pelo menos um dia de intervalo.</p>
        <p className="course-meta">A revisão confere o resultado que você escreveu. “Sem pista” indica que você acertou de primeira nessa versão sem abrir a ajuda do site. A explicação é sua autoavaliação.</p>
        <ul className="course-links evidence-list" role="list">{practiced.map(id => {
          const attempt = progress.lessons[id];
          const r = attempt.review;
          const finished = r && solved(id, r);
          return <li key={id}><div>
            <a href={guidedHref(id)}>{reviewFor(id, 0).skill}</a>
            <small>{r?.proofs.length ? evidence(r).label : 'Prática guiada'}{attempt.setupMode === 'read' && ' · Leitura sem instalação'}{r?.repeat && ' · Você pediu para repetir'}</small>
          </div>
          <a href={reviewHref(id, finished)}>{finished ? 'Tentar de novo' : r ? 'Continuar teste' : 'Testar sem pistas'}</a></li>;
        })}</ul>
      </section>}
      <details className="course-disclosure" open={Object.keys(builds).some(id => progress.lessons[id]?.build)}>
        <summary>Painel de senhas · Aulas 2 a 6</summary>
        <p>Em cada etapa, você pode rever o código que passou na simulação.</p>
        <ul className="course-links" role="list">{Object.entries(builds).map(([id, build]) => {
          const draft = progress.lessons[id]?.build;
          return <li key={id}>
            <a href={guidedHref(id)}>{build.title}</a>
            <small> · {draft?.passedCode ? 'Testado na simulação' : draft ? 'Em construção' : 'Abrir aula'}</small>
            {draft?.passedCode && <details className="course-disclosure">
              <summary>Ver meu código testado</summary>
              <StudyCode code={draft.passedCode} label="Último código que passou na simulação" />
            </details>}
          </li>;
        })}</ul>
      </details>
      <details className="course-disclosure">
        <summary>Outros projetos em C#</summary>
        <div>
          <h2>Classificador de espera</h2>
          <p>Na prática final de Decisões e dados, você vai ler os minutos informados, validar a entrada e decidir se um atendimento está atrasado.</p>
        </div>
        <a className="course-text-link" href={guidedHref('U10P')}>Abrir a prática do classificador</a>
        <div><h2>Relatório da fila</h2><p>Na última aula de Repetições e coleções, acompanhe as mudanças de uma lista e confira o resultado com diferentes filas.</p></div>
        <a className="course-text-link" href={guidedHref('U15')}>Abrir a prática da fila</a>
      </details>
      <details className="course-disclosure" open={notes.length > 0}>
        <summary>Minhas explicações</summary>
        {notes.length
          ? <ul className="course-links" role="list">{notes.map(id => (
            <li key={id}>
              <a href={guidedHref(id)}>{getGuidedTitle(id)} <ArrowUpRight size={15} aria-hidden="true" /></a>
              <p className="formation-saved-note">{progress.lessons[id].note}</p>
            </li>
          ))}</ul>
          : <p>Escreva uma explicação na terceira parte de qualquer aula. Ela vai aparecer aqui neste navegador.</p>}
      </details>
      {repairs.length > 0 && <details className="course-disclosure">
        <summary>Meus rascunhos de correções</summary>
        <ul className="course-links">{repairs.map(id => <li key={id}>
          <a href={guidedHref(id)}>{getGuidedTitle(id)}</a>
          <pre className="course-answer"><code>{progress.lessons[id].repairCode}</code></pre>
        </li>)}</ul>
      </details>}
      <details className="course-disclosure">
        <summary>Registros das práticas extras</summary>
        <ul className="course-links" role="list">{missions.map(mission => {
          const attempt = progress.attempts[mission.id];
          return (
            <li key={mission.id}>
              <a href={missionHref(mission.id)}>{mission.title}</a>
              {attempt?.completedAt && <p className="course-meta">Prática registrada por você em {new Date(attempt.completedAt).toLocaleDateString('pt-BR')}.</p>}
              {attempt?.note && <p className="formation-saved-note">{attempt.note}</p>}
            </li>
          );
        })}</ul>
      </details>
      <details className="course-disclosure">
        <summary>Editor de C# · {savedCode.filter(id => studio.lessons[id].completedAt).length} de {guidedIds.length} desafios resolvidos</summary>
        <p>Os testes conferem o resultado do programa. Você pode continuar a editar um rascunho depois de resolver o desafio.</p>
        <ul className="course-links" role="list">{savedCode.map(id => <li key={id}>
          <a href={base + '?visao=editor&inicio=' + (guidedIds.indexOf(id) + 1)}>{getGuidedTitle(id)}</a>
          <small> · {studio.lessons[id].approved ? 'Versão aprovada recuperável · rascunho independente' : studio.lessons[id].completedAt ? 'Conclusão antiga · sem código aprovado' : 'Rascunho'}</small>
          {studio.lessons[id].approved && <details className="course-disclosure"><summary>Ver última versão aprovada</summary>
            <StudyCode code={studio.lessons[id].approved!.code} label="Código da última execução aprovada" />
            <p className="course-meta">Conferida em {new Date(studio.lessons[id].approved!.completedAt).toLocaleDateString('pt-BR')}.</p>
          </details>}
        </li>)}</ul>
        <a className="course-text-link" href={base + '?visao=editor'}>Abrir o editor</a>
      </details>
      <details className="course-disclosure">
        <summary>Treinos de reforço · {drills.length} {drills.length === 1 ? 'aula praticada' : 'aulas praticadas'}</summary>
        {gaps.length > 0 && <p>Vale retomar “{gaps[0].skill}”. {gaps[0].reason}</p>}
        <ul className="course-links" role="list">{drills.map(id => <li key={id}>
          <a href={base + '?visao=reforco&inicio=' + (guidedIds.indexOf(id) + 1)}>{reviewFor(id, 0).skill}{retryingAfterHelp(adaptive[id]) && ' · Retomar outra versão'}</a>
          <small> · {adaptive[id].proof?.helped ? 'Com ajuda' : adaptive[id].proof?.afterHelp ? 'Com ajuda e depois sem pista' : 'Sem pista'}</small>
        </li>)}</ul>
        <a className="course-text-link" href={base + '?visao=reforco'}>Abrir o reforço</a>
      </details>
      <details className="course-disclosure">
        <summary>Relatórios do simulador de trabalho</summary>
        <ul className="course-links" role="list">{assignments.map(a => <li key={a.id}>
          <a href={base + '?visao=simulador&demanda=' + a.id}>{a.name}</a>
          <small> · {professional.records[a.id]?.completedAt ? 'Abrir relatório e baixar Markdown' : professional.records[a.id] ? 'Continuar investigação' : 'Começar investigação'}</small>
        </li>)}</ul>
      </details>
      <ProjectCases />
      {children}
    </section>
  );
}

export default function CourseOverview({ view, progress }: { view: string; progress: FormationProgress }) {
  return view === 'formacao' ? <Path progress={progress} /> : <StudyDesk progress={progress} />;
}
