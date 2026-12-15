import type { ReactNode } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { getGuidedTitle, guidedGroups, guidedIds } from './data/guidedCourse';
import { missions } from './data/formation';
import { recommendedLesson, type FormationProgress } from './formationProgress';
import { guidedHref, pathHref } from './GuidedCourse';
import StudyDesk, { ProjectCases } from './StudyDesk';

const missionHref = (id: string) => pathHref + '&missao=' + id;
const base = import.meta.env.BASE_URL;

function GroupProgress({ ids, title, progress }: { ids: string[]; title: string; progress: FormationProgress }) {
  const practiced = ids.filter(id => progress.lessons[id]?.completedAt).length;
  return (
    <span className="course-unit-progress">
      <span>{practiced} de {ids.length} praticadas</span>
      <progress aria-label={'Aulas praticadas em ' + title} value={practiced} max={ids.length} />
    </span>
  );
}

function Path({ progress }: { progress: FormationProgress }) {
  const current = recommendedLesson(progress);
  return (
    <section className="formation course-overview">
      <header className="course-intro course-path-heading">
        <div><h1>Sua trilha de C#</h1><p>Comece com uma mensagem na tela. Em cada aula, acompanhe um exemplo e descubra sozinho o que outro programa faz.</p></div>
        <GroupProgress title="toda a trilha" ids={guidedIds} progress={progress} />
      </header>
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
                {group.ids.map((id, lessonIndex) => {
                  const practiced = Boolean(progress.lessons[id]?.completedAt);
                  return (
                    <li key={id}>
                      <a href={guidedHref(id)} aria-current={id === current ? 'step' : undefined}>
                        <span className={'course-lesson-index' + (practiced ? ' is-practiced' : '')} aria-hidden="true">
                          {practiced ? <Check size={16} strokeWidth={2.5} /> : lessonIndex + 1}
                        </span>
                        <strong>{getGuidedTitle(id)}</strong>
                        {practiced && <small>Praticada</small>}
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
      <a className="course-text-link" href={base + '?laboratorio=plantao'}>Aplicar condições e coleções na API de chamados <ArrowUpRight size={16} /></a>
      <details className="course-disclosure">
        <summary>O que vem depois</summary>
        <p>Depois das coleções, o percurso planejado passa por métodos, objetos e depuração. Essas etapas preparam a leitura de uma requisição que atravessa uma API, aplica uma regra e chega ao banco de dados. As aulas guiadas dessas etapas ainda estão em preparação.</p>
        <p><a href={base + '?visao=biblioteca'}>Consultar a biblioteca por assunto</a></p>
      </details>
    </section>
  );
}

export function StudyProject({ progress, children }: { progress: FormationProgress; children: ReactNode }) {
  const notes = guidedIds.filter(id => progress.lessons[id]?.note.trim());
  const repairs = guidedIds.filter(id => progress.lessons[id]?.repairCode !== undefined);
  return (
    <section className="formation course-overview course-project">
      <header className="course-intro">
        <h1>Mesa de atendimento</h1>
        <p>Seu projeto de estudo reúne programas e explicações que mostram o que você aprendeu.</p>
      </header>
      <ProjectCases />
      <section className="course-project-practice">
        <div>
          <h2>Classificador de espera</h2>
          <p>Na prática final de Decisões e dados, você vai ler os minutos informados, validar a entrada e decidir se um atendimento está atrasado.</p>
        </div>
        <a className="formation-primary" href={guidedHref('U10P')}>Abrir prática do classificador</a>
      </section>
      <section className="course-project-practice">
        <div><h2>Relatório da fila</h2><p>Na última aula de Repetições e coleções, acompanhe as mudanças de uma lista e confira o resultado com diferentes filas.</p></div>
        <a className="course-text-link" href={guidedHref('U15')}>Abrir a prática da fila</a>
      </section>
      <section className="course-project-notes">
        <h2>Minhas explicações</h2>
        {notes.length
          ? <ul className="course-links" role="list">{notes.map(id => (
            <li key={id}>
              <a href={guidedHref(id)}>{getGuidedTitle(id)} <ArrowUpRight size={15} aria-hidden="true" /></a>
              <p className="formation-saved-note">{progress.lessons[id].note}</p>
            </li>
          ))}</ul>
          : <p>Escreva uma explicação na parte <strong>Explicar</strong> de qualquer aula. Ela vai aparecer aqui neste navegador.</p>}
      </section>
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
      {children}
    </section>
  );
}

export default function CourseOverview({ view, progress }: { view: string; progress: FormationProgress }) {
  return view === 'formacao' ? <Path progress={progress} /> : <StudyDesk progress={progress} />;
}
