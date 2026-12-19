import { useState } from 'react';
import type { GuidedLesson } from './data/guidedCourse';
import { executionFrames } from './executionFrames';
import StudyCode from './StudyCode';
import './execution.css';

export default function Execution({ lesson }: { lesson: GuidedLesson }) {
  const [position, move] = useState(0);
  const [alternate, change] = useState(false);
  const frames = executionFrames(lesson.id, alternate);
  if (!frames.length) return null;
  const current = frames[position - 1];
  const prior = frames[position - 2];
  const code = alternate ? lesson.code.replace('int vagas = 2;', 'int vagas = 0;') : lesson.code;
  const done = position === frames.length;
  return <details className="course-disclosure execution">
    <summary>Simular a execução passo a passo</summary>
    <p>Avance uma instrução por vez. Antes de cada passo, tente prever o que vai mudar.</p>
    {lesson.id === 'U07' && <label>Vagas no início{' '}
      <select value={alternate ? 0 : 2} onChange={event => { change(event.target.value === '0'); move(0); }}>
        <option value="2">2 vagas</option><option value="0">Nenhuma vaga</option>
      </select>
    </label>}
    <div className="course-example-grid">
      <div className="study-console course-example">
        <StudyCode code={code} activeLine={current?.line} label="Programa da simulação" />
        <div className="study-console-output">
          <span>Saída até agora</span>
          <pre><code>{current?.output || 'Nada escrito ainda'}</code></pre>
        </div>
      </div>
      <div className="execution-track">
        <div role="status" aria-atomic="true">
          <span className="course-line-label">{done ? 'Fim do programa' : 'Passo ' + position + ' de ' + frames.length}{current && ' · Linha ' + current.line}</span>
          <progress aria-label="Progresso da simulação" value={position} max={frames.length}/>
          <h4>Valores na memória</h4>
          {!current ? <p>Ainda não há valores guardados.</p> : <>
            <dl>{Object.entries(current.memory).map(([name, value]) => {
              const old = prior?.memory[name];
              return <div key={name} data-changed={value !== old}>
                <dt><code>{name}</code></dt>
                <dd>{old !== undefined && old !== value && <span>{old} → </span>}{value}</dd>
              </div>;
            })}</dl>
            <p>{current.note}</p>
            {current.output && current.output !== prior?.output && <span className="execution-sr">Saída até agora {current.output}</span>}
          </>}
        </div>
        <div className="course-line-controls">
          <button disabled={!position} onClick={() => move(position - 1)}>Voltar</button>
          <button onClick={() => move(done ? 0 : position + 1)}>{done ? 'Reiniciar' : position ? 'Avançar' : 'Começar'}</button>
        </div>
      </div>
    </div>
  </details>;
}
