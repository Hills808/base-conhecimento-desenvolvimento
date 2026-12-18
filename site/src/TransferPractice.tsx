import { useState } from 'react';
import { guidedIds } from './data/guidedCourse';
import { reinforcementFor } from './data/reinforcement';

export default function TransferPractice({id,level}:{id:string;level:number}) {
  if (id === 'M05' || !guidedIds.includes(id)) return null;
  return <Comparison key={id + ':' + level} id={id} level={level} />;
}

function Comparison({ id, level }: { id: string; level: number }) {
  const [answers, setAnswers] = useState(['', '']);
  const [checked, setChecked] = useState(false);
  const runs = [0, 1].map(variant => reinforcementFor(id, variant));
  const matches = runs.map((run, i) => answers[i].trimEnd() === run.output);
  const correct = matches[1] && (level === 0 || matches[0]);

  return <details className="studio-hint">
    <summary>Comparar duas execuções de C#</summary>
    <p>Cada programa começa do zero. O que muda na saída? Escreva uma linha por vez, sem as aspas do código.</p>
    {runs.map((run, i) => {
      const solved = level === 0 && i === 0;
      const mistake = run.misconception;
      return <fieldset key={i}>
        <legend>Programa {i === 0 ? 'A' : 'B'}{solved && ' · exemplo resolvido'}</legend>
        {run.input !== undefined && <p>Entrada • <code>{run.input || 'apenas Enter'}</code></p>}
        <pre><code>{run.code}</code></pre>
        {solved ? <>
          <pre>{run.output}</pre>
          <p>{run.explanation}</p>
        </> : <>
          {level === 0 && <p>{run.hint}</p>}
          <label>Saída prevista para {i === 0 ? 'A' : 'B'}
            <textarea rows={3} spellCheck={false} value={answers[i]} onChange={event => {
              const next = [...answers];
              next[i] = event.target.value;
              setAnswers(next);
              setChecked(false);
            }}/>
          </label>
          {checked && <p>{matches[i] ? run.explanation
            : mistake && answers[i].trimEnd() === mistake.guess ? mistake.feedback
            : level === 2 ? 'A saída difere. Refaça a execução no papel e confira a ordem das linhas.'
            : 'Revise a linha ' + run.focusLine + '. ' + run.hint}</p>}
        </>}
      </fieldset>;
    })}
    <button type="button" onClick={() => setChecked(true)}
      disabled={!answers[1].trim() || (level !== 0 && !answers[0].trim())}>Conferir previsão</button>
    <p role="status">{checked && (correct
      ? 'A previsão confere. Explique o que mudou de A para B e teste sua correção no editor.'
      : 'Revise a previsão com o comentário abaixo de cada programa e tente de novo.')}</p>
  </details>;
}
