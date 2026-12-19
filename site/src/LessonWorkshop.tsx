import { ArrowRight, Play } from 'lucide-react';
import terminal from './images/painel.svg';
import { useId, useRef, useState, type Ref } from 'react';
import { predictionFeedback, sameOutput, type Workshop } from './data/guidedWorkshops';
import type { GuidedAttempt } from './formationProgress';
import StudyCode from './StudyCode';

export function FirstMessageExperiment({ attempt, change, heading, onNext }: WorkshopProps & {
  heading: Ref<HTMLHeadingElement>; onNext: () => void;
}) {
  const { first, display, message } = attempt.panel ?? { first: '', display: '', message: 'Biblioteca fechada' };
  const inputId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const literal = JSON.stringify(message).replace(/\u0085/g, '\\u0085').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const changed = first && display.trim() !== first.trim();
  const draft = display !== message;
  const ready = changed && !draft;
  const hintId = useId();
  const hint = !message.trim() ? 'Digite um aviso para poder mostrá-lo.' :
    !first ? 'Mostre a mensagem no painel e observe o que aparece na tela.' :
    ready ? 'O painel só mudou quando você executou a instrução de novo. Experimente outro texto ou siga para a prática.' :
    draft ? 'Você já mudou o texto. Envie de novo para atualizar a tela.' :
    first === 'Biblioteca fechada' ? 'A biblioteca abriu. Troque “fechada” por “aberta” e envie o aviso de novo.' : 'Troque uma palavra da mensagem e envie o aviso de novo.';

  return <>
    <section className="message-lab">
      <form className="message-entry" onSubmit={event => {
        event.preventDefault();
        if (!message.trim() || !draft) return;
        change({ panel: { first: first || message, message, display: message } });
        requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'nearest' }));
      }}>
        <h2 ref={heading} tabIndex={-1}>{!first ? 'Um aviso na biblioteca' : ready ? 'Você mudou o resultado!' : 'Agora troque uma palavra'}</h2>
        <p id={hintId} aria-live="polite">{hint}</p>
        <label className="formation-note" htmlFor={inputId}>Mensagem da biblioteca</label>
        <input className="course-message-input" id={inputId} type="text" maxLength={80} value={message}
          aria-describedby={hintId} onChange={event => change({ panel: { first, display, message: event.target.value } })} />
        {ready ? <button type="button" className="formation-primary" onClick={onNext}>
          Ir para a prática <ArrowRight size={19} />
        </button> : <button type="submit" className="formation-primary" disabled={!message.trim() || !draft}>
          <Play size={16} fill="currentColor"/>{display ? 'Mostrar de novo' : 'Mostrar no painel'}
        </button>}
      </form>
      <div className="message-sign" ref={panel}>
        <img src={terminal} width="720" height="656" alt="" />
        <div className="message-display" role="status" aria-label="Painel da biblioteca" aria-atomic="true">
          {display ? <strong data-long={display.length > 26}>{display}</strong> :
            <svg aria-hidden="true" viewBox="0 0 154 60" fill="currentColor">
              <rect x="23" y="5" width="16" height="30" rx="8"/><rect x="115" y="5" width="16" height="30" rx="8"/>
              <path d="M55 34q22 23 44 0" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/>
              <path d="M4 31v4m9-4v4m128-4v4m9-4v4" stroke="#ffc36b" strokeWidth="6" strokeLinecap="round"/>
            </svg>}
        </div>
      </div>
    </section>
    {first && <section className="message-guide">
      <h3>{draft ? 'Sua nova instrução' : 'A instrução que você executou'}</h3>
      <div className="message-guide-grid">
        <figure className="study-console course-example">
          <figcaption><span className="study-file">Program.cs</span><span>Instrução em C#</span></figcaption>
          <StudyCode code={'Console.WriteLine(' + literal + ');'} label="Instrução com a sua mensagem" />
          <div className="study-console-output">
            <span>{draft ? 'Saída esperada ao executar' : 'Mensagem mostrada'}</span>
            <pre tabIndex={0} aria-label={draft ? 'Saída esperada ao executar' : 'Mensagem mostrada'}><code>{draft ? message : display}</code></pre>
          </div>
        </figure>
        <dl className="message-guide-terms">
          <div><dt>Instrução</dt><dd>Aqui, <code>Console.WriteLine</code> pede ao programa para mostrar uma linha com a mensagem.</dd></div>
          <div><dt>Mensagem</dt><dd>O texto entre aspas é o que queremos mostrar.</dd></div>
          <div><dt>Saída</dt><dd>É o resultado que aparece na tela após executar.</dd></div>
        </dl>
      </div>
    </section>}
    <p className="course-meta simulation-note">C# se lê “C sharp”. Esta é uma simulação. Na aula 7, você pode executar o programa no seu computador.</p>
  </>;
}

export function CodeWalkthrough({ code, trace }: { code: string; trace: Workshop['trace'] }) {
  const [position, setPosition] = useState(0);
  const step = trace[position];
  return (
    <details className="course-disclosure">
      <summary>Ler o exemplo linha por linha</summary>
      <StudyCode code={code} activeLine={step.line} label="Código do exemplo com a linha comentada em destaque" />
      <div className="course-trace-comment" aria-live="polite" aria-atomic="true">
        <strong>Passo {position + 1} de {trace.length} · Linha {step.line}</strong>
        <p>{step.observation}</p>
      </div>
      <div className="course-workshop-actions">
        <button type="button" disabled={position === 0} onClick={() => setPosition(position - 1)}>Passo anterior</button>
        <button type="button" disabled={position === trace.length - 1} onClick={() => setPosition(position + 1)}>Próximo passo</button>
      </div>
    </details>
  );
}

function KeyboardInput({ value }: { value: string }) {
  return value === '' ? <p className="course-meta">A pessoa apenas aperta Enter.</p> : (
    <div className="course-sample"><span>Entrada digitada</span><pre><code>{value}</code></pre></div>
  );
}

type WorkshopProps = { attempt: GuidedAttempt; change: (patch: Partial<GuidedAttempt>) => void };

export function OutputPractice({ task, attempt, change }: WorkshopProps & { task: Workshop['task'] }) {
  const id = useId();
  const correct = sameOutput(attempt.prediction, task.output);
  return (
    <section className="course-workshop" aria-labelledby={id + '-title'}>
      <h3 id={id + '-title'}>O que este programa mostra?</h3>
      <p>{task.context}</p>
      <StudyCode code={task.code} label="Novo programa para ler por conta própria" />
      {task.input !== undefined && <KeyboardInput value={task.input} />}
      <label className="formation-note" htmlFor={id}>Minha previsão da saída</label>
      <p className="course-meta" id={id + '-hint'}>Escreva como apareceria no console, uma linha por mensagem. Os números da margem servem para acompanhar o código.</p>
      <textarea className="course-code-input" id={id} rows={3} spellCheck={false} maxLength={2000} aria-describedby={id + '-hint'} value={attempt.prediction} onChange={event => change({ prediction: event.target.value, predictionChecked: false })} />
      <button type="button" disabled={!attempt.prediction.trim()} onClick={() => change({ predictionChecked: true })}>Conferir minha previsão</button>
      <div role="status" aria-live="polite">
        {attempt.predictionChecked && <p className={'course-feedback' + (correct ? ' is-correct' : '')}><strong>{correct ? 'A previsão confere. ' : 'Vamos rastrear. '}</strong>{predictionFeedback(task, attempt.prediction)}</p>}
      </div>
      <details className="course-disclosure course-help">
        <summary>Preciso de ajuda com este programa</summary>
        <p>{task.hint}</p>
        <details className="course-disclosure">
          <summary>Ver a saída comentada</summary>
          <pre><code>{task.output}</code></pre>
          <p>{task.explain}</p>
        </details>
      </details>
    </section>
  );
}

export function RepairPractice({ lessonId, repair, attempt, change }: WorkshopProps & { lessonId: string; repair: Workshop['repair'] }) {
  const id = useId();
  const code = attempt.repairCode ?? repair.code;
  const filename = 'Oficina-' + lessonId + '.cs';
  function downloadCode() {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <details className="course-disclosure course-repair">
      <summary>Oficina de correção · Investigue uma falha</summary>
      <p>{repair.brief}</p>
      <label className="formation-note" htmlFor={id}>Código para investigar e editar</label>
      <textarea className="course-code-input" id={id} rows={Math.min(12, repair.code.split('\n').length + 1)} spellCheck={false} maxLength={8000} value={code} onChange={event => change({ repairCode: event.target.value })} />
      <p className="course-meta">Seu rascunho fica neste navegador. Você pode testar a alteração no seu computador.</p>
      <details className="course-disclosure">
        <summary>Testar a minha versão em C#</summary>
        <ol className="course-instructions">
          <li>Baixe o arquivo e guarde-o em uma pasta de estudos. O arquivo contém o código que está no campo acima. <button type="button" onClick={downloadCode}>Baixar {filename}</button></li>
          <li>Com o SDK .NET 10 instalado, abra essa pasta no VS Code. Em <strong>Terminal → Novo Terminal</strong>, execute <code>dotnet run --file {filename}</code>. <a href={import.meta.env.BASE_URL + '?visao=formacao&inicio=7'}>Ver como preparar o ambiente</a></li>
          <li>Execute novamente para cada caso abaixo. Quando houver entrada, digite uma linha de cada vez e pressione Enter.</li>
        </ol>
        <ul className="course-test-cases" aria-label="Casos para conferir a correção">
          {repair.tests.map((test, index) => <li key={index}>
            {test.input !== undefined ? <KeyboardInput value={test.input} /> : repair.code.includes('ReadLine(') && <p className="course-meta">Encerre a entrada antes de digitar texto. No Windows, pressione Ctrl + Z e Enter em uma linha vazia.</p>}
            <span>Saída esperada</span><pre><code>{test.output}</code></pre>
          </li>)}
        </ul>
      </details>
      <details className="course-disclosure course-help"><summary>Uma pista para localizar o erro</summary><p>{repair.hint}</p></details>
      <details className="course-disclosure">
        <summary>Comparar com uma correção explicada</summary>
        <StudyCode code={repair.solution} label="Uma possível correção" />
        <p>{repair.explanation}</p>
      </details>
    </details>
  );
}
