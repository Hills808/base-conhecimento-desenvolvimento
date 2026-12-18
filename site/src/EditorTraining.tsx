import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Lightbulb, Play, ArrowRight } from 'lucide-react';
import { guidedIds } from './data/guidedCourse';
import { firstMismatch, explainCompilerError, explainDifference } from './data/studioChallenges';
import { readAdaptive } from './adaptiveStudy';
import { readStudio, studioKey } from './studioProgress';
import { checkedPractice, practiceStorageKey, readPractices, savePractice, startPractice, type EditorPractice } from './editorPractice';
import { editorExercise, prepareExercise, resumeExercise } from './editorExercises';
import { runCSharpCases } from './csharpRunner';
import StudyCode from './StudyCode';

function current(id: string) {
  const issue = readStudio().lessons[id]?.difficulty;
  return issue && resumeExercise(id, issue, readPractices()[id], readAdaptive()[id]?.variant);
}

export default function EditorTraining({ id }: { id: string }) {
  const [entry, setEntry] = useState(() => current(id));
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState('');
  const [saved, setSaved] = useState(true);
  const controller = useRef<AbortController | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const number = guidedIds.indexOf(id) + 1;
  const back = import.meta.env.BASE_URL + '?visao=editor&inicio=' + number;
  useEffect(() => {
    function refresh(event: Event) {
      if (event instanceof StorageEvent && event.key && ![practiceStorageKey, studioKey].includes(event.key)) return;
      controller.current?.abort();
      controller.current = null;
      setBusy(''); setEntry(current(id)); setFeedback('');
    }
    const events = ['pageshow', 'storage', 'curva-aberta-backup-restored'];
    events.forEach(name => window.addEventListener(name, refresh));
    return () => {
      events.forEach(name => window.removeEventListener(name, refresh));
      controller.current?.abort();
    };
  }, [id]);
  function persist(value: EditorPractice) {
    const next = { ...value, updatedAt: new Date().toISOString() };
    setSaved(savePractice(id, next));
    setEntry(next);
  }
  if (!entry) return <article className="formation refresh-skill">
    <h1>Treino do editor</h1><p>Não há dificuldade pendente nesta aula.</p>
    <a className="formation-primary" href={back}>Voltar ao editor</a>
  </article>;
  const task = editorExercise(id, entry);
  const predict = task.mode === 'prediction';
  const done = Boolean(entry.solvedAt);
  const title = predict ? 'Interpretar a saída' : task.mode === 'logic' ? 'Testar a regra' : 'Corrigir um erro de compilação';
  async function check(draft: EditorPractice) {
    if (controller.current || draft.solvedAt || !draft.text.trim()) return;
    const run = new AbortController();
    controller.current = run;
    setFeedback('');
    try {
      setBusy(predict ? 'Conferindo…' : 'Preparando o compilador…');
      const results = predict ? [{ output: draft.text, error: undefined, line: undefined }]
        : await runCSharpCases(draft.text, task.tests.map(test => test.input), run.signal, setBusy);
      if (run.signal.aborted) return;
      const index = firstMismatch(task.tests, results);
      if (index >= 0) {
        const result = results[index];
        if (!result) throw new Error();
        if (result.error) {
          const diagnostic = result.error.match(/CS\d{4}/)?.[0];
          setFeedback((result.line ? 'Linha ' + result.line + ' · ' : '') + result.error +
            (diagnostic && draft.help ? ' ' + explainCompilerError(diagnostic) : ''));
          if (!diagnostic) return;
        } else {
          const test = task.tests[index];
          setFeedback((task.mode === 'logic' ? 'Entrada ' + test.input.replace('\n', ', ') +
            '. Esperado ' + test.output + '. Recebido ' + (result.output.trim().slice(0,80) || 'sem saída') + '. ' : '') +
            explainDifference(result.output, test.output));
        }
      }
      persist(checkedPractice(draft, index < 0));
    } catch {
      if (!run.signal.aborted) setFeedback('Execução interrompida. Sua tentativa continua aqui.');
    } finally {
      if (controller.current === run) { controller.current = null; setBusy(''); }
    }
  }

  return <article className="formation refresh-skill">
    <div className="refresh-nav">
      <a href={back}><ChevronLeft size={18}/>Voltar ao editor</a>
      <span>Aula {number} · Treino {entry.variant ? 'B' : 'A'}</span>
    </div>
    <header>
      <h1>{title}</h1>
      <p>{task.goal}</p>
      {entry.kind === 'compiler' && <details>
        <summary>Como ler a mensagem do compilador?</summary>
        <p>O número da linha mostra onde o compilador parou. Às vezes falta algo na linha anterior.
          O código CS identifica o tipo de problema. Leia a primeira mensagem, faça uma mudança e execute de novo.</p>
        {entry.diagnostic && <p>Seu programa indicou {entry.diagnostic}. Execute o exemplo antes de editar e compare as duas mensagens.</p>}
      </details>}
    </header>
    <div className="refresh-board">
      <div className="refresh-program">
        <figure className="study-console">
          <figcaption>{predict ? 'Programa em C#' : 'Exemplo original'}</figcaption>
          <StudyCode code={task.code} activeLine={entry.help || done ? task.line : undefined}/>
        </figure>
        {task.input !== undefined && <p className="refresh-input">Entrada · {task.input || 'Enter sem texto'}</p>}
        {task.mode === 'logic' && <details className="refresh-extra"><summary>Ver casos de teste</summary>
          <ul>{task.tests.map(test => <li key={test.input}>{test.input.replace('\n', ', ')} → {test.output}</li>)}</ul>
        </details>}
        <p>O treino usa uma cópia separada. Para concluir o desafio, execute seu programa no editor.</p>
      </div>
      <form className="refresh-answer" onSubmit={event => { event.preventDefault(); void check(entry); }}>
        <label htmlFor="editor-training">{predict ? 'Sua previsão' : 'Sua correção'}</label>
        <p>{predict ? 'Digite a saída, uma linha por mensagem.' : 'Edite o exemplo e use Ctrl + Enter para executar.'}</p>
        <textarea id="editor-training" ref={field} spellCheck={false} autoCapitalize="off" autoComplete="off"
          maxLength={1500} rows={predict ? 3 : Math.max(5, task.code.split('\n').length + 1)}
          value={entry.text} readOnly={done || !!busy}
          onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); void check(entry); } }}
          onChange={e => { setFeedback(''); persist({ ...entry, text: e.target.value }); }}/>
        {!done && <div className="refresh-actions">
          {busy ? <button type="button" className="formation-primary" onClick={() => controller.current?.abort()}>Interromper</button> :
            <button className="formation-primary" type="submit" disabled={!entry.text.trim()}><Play size={16}/>{predict ? 'Conferir previsão' : 'Executar correção'}</button>}
          {!busy && entry.help < 2 && <button className="refresh-secondary" type="button"
            onClick={() => persist({ ...entry, help: entry.help + 1 })}><Lightbulb size={18}/>{entry.help ? 'Explicar a regra' : 'Pedir uma pista'}</button>}
        </div>}
        {!saved && <p role="alert">O navegador não conseguiu salvar. Exporte uma cópia antes de sair.</p>}
        <div role="status" aria-live="polite">
          {!done && entry.help > 0 && <p>Linha {task.line} · {entry.help > 1 ? task.explanation : task.hint}</p>}
          {(busy || feedback) && <p className="refresh-result">{busy || feedback}</p>}
          {done && <div className="refresh-result">
            <strong>{entry.solo ? 'Acerto sem pista' : 'Acerto com pista'}</strong>
            <p>{task.explanation}</p>
            <p>{predict ? 'Qual instrução determinou o resultado?' : 'O que você mudou e por que funcionou?'}</p>
          </div>}
        </div>
        {done && <div className="refresh-actions">
          <a href={back} className="formation-primary">Aplicar no editor <ArrowRight size={18}/></a>
          <button type="button" className="refresh-secondary" onClick={() => {
            setFeedback('');
            persist(prepareExercise(id, startPractice(entry, entry.signal, entry.kind, entry.diagnostic)));
            requestAnimationFrame(() => field.current?.focus());
          }}>Tentar outra versão sem pista</button>
        </div>}
      </form>
    </div>
  </article>;
}
