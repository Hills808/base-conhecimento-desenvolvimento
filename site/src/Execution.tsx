import { useRef, useState } from 'react';
import type { GuidedLesson } from './data/guidedCourse';
import { executionFrames } from './executionFrames';
import StudyCode from './StudyCode';
import './execution.css';

export default function Execution({ lesson }: { lesson: Pick<GuidedLesson, 'code' | 'id' | 'input'> }) {
  const [position, move] = useState(0);
  const [alternate, change] = useState(false);
  const [predict, setPredict] = useState(false);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState('');
  const answer = useRef<HTMLInputElement>(null);
  const forward = useRef<HTMLButtonElement>(null);
  function jump(step: number) {
    move(step);
    setGuess('');
    setFeedback('');
  }
  const frames = executionFrames(lesson.id, alternate);
  if (!frames.length) return null;
  const current = frames[position - 1];
  const prior = frames[position - 2];
  const code = alternate ? lesson.code.replace('int vagas = 2;', 'int vagas = 0;') : lesson.code;
  const done = position === frames.length;
  const next = frames[position];
  const challenge = predict && next && next.output !== (current?.output ?? '');
  const expected = next?.output.split('\n').at(-1) ?? '';
  return <details className="course-disclosure execution">
    <summary>Simular a execução passo a passo</summary>
    <p>Avance uma instrução por vez. Antes de cada passo, tente prever o que vai mudar.</p>
    {lesson.id === 'U07' && <label>Vagas no início{' '}
      <select value={alternate ? 0 : 2} onChange={event => { change(event.target.value === '0'); jump(0); }}>
        <option value="2">2 vagas</option><option value="0">Nenhuma vaga</option>
      </select>
    </label>}
    <label className="predict-toggle"><input type="checkbox" checked={predict} onChange={event => {
      setPredict(event.target.checked);
      jump(0);
    }} /> Desafio de previsão · recomeçar e prever cada saída</label>
    {lesson.input !== undefined && <p>Entrada digitada <code>{JSON.stringify(lesson.input)}</code></p>}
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
          {frames.some(frame => Object.keys(frame.memory).length) && <h4>Valores na memória</h4>}
          {!current ? <p>Comece pela primeira linha do programa.</p> : <>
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
        {challenge && <form className="prediction-form" onSubmit={event => {
          event.preventDefault();
          if (guess.trim() === expected) {
            jump(position + 1);
            setFeedback('Acertou! A saída ganhou uma linha.');
            requestAnimationFrame(() => (answer.current ?? forward.current)?.focus());
          } else {
            setFeedback('Tente de novo. Confira letras, espaços e sinais. Escreva só o que aparece na tela.');
          }
        }}>
          <label>O que a linha {next.line} vai mostrar?
            <input ref={answer} value={guess} autoComplete="off" spellCheck={false} maxLength={120}
              onChange={event => { setGuess(event.target.value); setFeedback(''); }} />
          </label>
          <button disabled={!guess.trim()}>Conferir previsão</button>
        </form>}
        <div role="status">{feedback}</div>
        <div className="course-line-controls">
          <button disabled={!position} onClick={() => jump(position - 1)}>Voltar</button>
          <button ref={forward} onClick={() => jump(done ? 0 : position + 1)}>{challenge ? 'Revelar' : done ? 'Reiniciar' : position ? 'Avançar' : 'Começar'}</button>
        </div>
      </div>
    </div>
  </details>;
}
