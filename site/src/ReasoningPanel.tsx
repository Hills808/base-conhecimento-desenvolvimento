import { useRef, useState } from 'react';
import StudyCode from './StudyCode';
import { challengesFor } from './reasoning';
import './reasoning.css';

const titles = { valor: 'Prever valor', caminho: 'Prever caminho', erro: 'Encontrar erro' };

export default function Reasoning({ id }: { id: string }) {
  const tasks = challengesFor(id);
  const firstOption = useRef<HTMLButtonElement>(null);
  const [index, select] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number | undefined>>({});
  if (!tasks.length) return null;
  const task = tasks[index];
  const answer = answers[index];
  const solved = answer === task.correct;
  const completed = tasks.filter((item, i) => answers[i] === item.correct).length;
  function choose(option: number | undefined) {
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
        <StudyCode code={task.code} activeLine={solved ? task.line : undefined} label="Código do desafio" />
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
          {answer !== undefined && <p><strong>{solved ? 'Acertou! Veja a linha ' + task.line + '.' : 'Tente outra vez.'}</strong> {solved ? task.explanation : task.hint}</p>}
        </div>
        {solved && <button onClick={() => {
          choose(undefined);
          requestAnimationFrame(() => firstOption.current?.focus());
        }}>Refazer desafio</button>}
      </section>
    </div>
    <p className="course-meta">Treino opcional. O placar vale enquanto esta etapa estiver aberta.</p>
  </details>;
}
