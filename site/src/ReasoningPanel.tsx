import { useRef, useState } from 'react';
import StudyCode from './StudyCode';
import { challengesFor } from './reasoning';
import { reasoningHints } from './reasoningHints';
import { errorHint } from './errorHints';
import { guidedIds } from './data/guidedCourse';
import type { GuidedAttempt } from './formationProgress';
import './reasoning.css';

const titles = { valor: 'Prever valor', caminho: 'Prever caminho', erro: 'Encontrar erro' };

export default function Reasoning({ id, difficulty, suggested, onMiss }: {
  id: string;
  difficulty: GuidedAttempt['reasoning'];
  suggested: boolean;
  onMiss: (entry: NonNullable<GuidedAttempt['reasoning']>) => void;
}) {
  const tasks = challengesFor(id);
  const firstOption = useRef<HTMLButtonElement>(null);
  const [index, select] = useState(() => suggested ? Math.max(0, tasks.findIndex(t => t.kind === difficulty?.kind)) : 0);
  const [misses, setMisses] = useState<Record<number, number>>({});
  const [answers, setAnswers] = useState<Record<number, number | undefined>>({});
  if (!tasks.length) return null;
  const task = tasks[index];
  const answer = answers[index];
  const solved = answer === task.correct;
  const completed = tasks.filter((item, i) => answers[i] === item.correct).length;
  const repeated = (misses[index] ?? 0) >= 2;
  const hint = answer === undefined || solved ? '' : task.kind === 'erro'
    ? errorHint(id, task, answer) : reasoningHints[id + ':' + task.kind]?.[answer] ?? task.hint;
  function choose(option: number | undefined) {
    if (option === answer) return;
    if (option === undefined) setMisses(previous => ({ ...previous, [index]: 0 }));
    else if (option !== task.correct) {
      const count = (misses[index] ?? 0) + 1;
      setMisses(previous => ({ ...previous, [index]: count }));
      onMiss({ kind: task.kind, at: new Date().toISOString(), repeated: count > 1 });
    }
    setAnswers(previous => ({ ...previous, [index]: option }));
  }
  return <details className="course-disclosure reasoning">
    <summary>Desafios de raciocínio · {completed} de {tasks.length}</summary>
    {tasks.length > 1 && <div className="reasoning-modes" role="group" aria-label="Escolha um desafio">
      {tasks.map((item, i) => <button key={item.kind} aria-pressed={index === i} onClick={() => select(i)}>
        {answers[i] === item.correct && '✓ '}{titles[item.kind]}
      </button>)}
    </div>}
    <div className="course-example-grid">
      <div className="study-console course-example">
        <StudyCode code={task.code} activeLine={solved || repeated ? task.line : undefined} label="Código do desafio" />
      </div>
      <section aria-label={titles[task.kind]}>
        <h3>{titles[task.kind]}</h3>
        <p>{task.question}</p>
        <div className="reasoning-options">
          {task.options.map((option, i) => <button key={i} ref={i === 0 ? firstOption : undefined} aria-pressed={answer === i}
            aria-disabled={solved} onClick={() => !solved && choose(i)}>
            {option}
          </button>)}
        </div>
        <div role="status" aria-atomic="true">
          {answer !== undefined && <p><strong>{solved ? 'Acertou! Veja a linha ' + task.line + '.' : 'Tente outra vez.'}</strong> {solved ? task.explanation : hint}</p>}
        </div>
        {repeated && !solved && <p className="reasoning-tip">Releia a linha {task.line} em destaque. {task.hint}</p>}
        {suggested && difficulty?.kind === task.kind && <p>
          <a className="course-text-link" href={import.meta.env.BASE_URL + '?visao=reforco&inicio=' + (guidedIds.indexOf(id) + 1)}>
            {solved ? 'Conferir o que aprendi em outro exemplo' : 'Treinar esta ideia com outro exemplo'}
          </a>
        </p>}
        {solved && <button onClick={() => {
          choose(undefined);
          requestAnimationFrame(() => firstOption.current?.focus());
        }}>Refazer desafio</button>}
      </section>
    </div>
    <p className="course-meta">Treino opcional. O placar vale enquanto esta etapa estiver aberta. Uma dificuldade pode gerar uma sugestão de reforço no plano de hoje.</p>
  </details>;
}
