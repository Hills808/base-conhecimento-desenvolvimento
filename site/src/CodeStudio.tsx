import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CodeXml, Lightbulb, Play, RotateCcw, Square, Terminal } from 'lucide-react';
import { getGuidedLesson, getGuidedTitle, guidedIds, setupLesson } from './data/guidedCourse';
import { challengeCases, explainCompilerError, explainDifference, firstMismatch, studioChallenges } from './data/studioChallenges';
import { codeLimit, inputLimit, readStudio, saveStudio, studioKey, type StudioDraft } from './studioProgress';
import { runCSharpCases } from './csharpRunner';
import './code-studio.css';

type Props = { lessonId: string; embedded?: boolean };
type Outcome = { output: string; error?: string; line?: number; passed?: boolean; expected?: string; test?: number };
const base = import.meta.env.BASE_URL;

function Studio({ lessonId: id, embedded }: Props) {
  const inputId = useId(), codeId = useId();
  const lesson = getGuidedLesson(id);
  const initial = { code: (lesson ?? setupLesson).code, input: lesson?.input ?? '' };
  const [draft, setDraft] = useState<StudioDraft>(() => readStudio().lessons[id] ?? initial);
  const [undo, setUndo] = useState<StudioDraft>();
  const [outcome, setOutcome] = useState<Outcome>();
  const [busy, setBusy] = useState('');
  const [saved, setSaved] = useState<boolean>();
  const [free, setFree] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLElement>(null);
  const controller = useRef<AbortController | null>(null);
  const n = guidedIds.indexOf(id) + 1;
  const lessonLink = base + '?visao=formacao&inicio=' + n;
  const challenge = studioChallenges[id];
  const tests = challengeCases(id);
  const canEditInput = free || id === 'U08A';
  const Heading = embedded ? 'h2' : 'h1';
  const hasChanges = draft.code !== initial.code || draft.input !== initial.input;
  const failed = outcome && !outcome.error && outcome.passed === false;

  useEffect(() => {
    function reload() {
      controller.current?.abort();
      controller.current = null;
      setDraft(readStudio().lessons[id] ?? { code: (lesson ?? setupLesson).code, input: lesson?.input ?? '' });
      setBusy(''); setOutcome(undefined); setUndo(undefined); setSaved(undefined);
    }
    function sync(event: StorageEvent) {
      if (!event.key || event.key === studioKey) reload();
    }
    window.addEventListener('storage', sync);
    window.addEventListener('curva-aberta-backup-restored', reload);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('curva-aberta-backup-restored', reload);
      controller.current?.abort();
      controller.current = null;
    };
  }, [id, lesson]);

  function update(next: StudioDraft, restore?: StudioDraft) {
    setOutcome(undefined);
    setUndo(restore);
    setSaved(saveStudio(id, next));
    setDraft(next);
  }

  function focusLine(number: number) {
    const el = editor.current;
    if (!el) return;
    const lines = el.value.split('\n');
    const index = Math.max(1, Math.min(number, lines.length)) - 1;
    const start = lines.slice(0, index).reduce((n, line) => n + line.length + 1, 0);
    el.focus();
    el.setSelectionRange(start, start + lines[index].length);
  }

  function stop() {
    controller.current?.abort();
    controller.current = null;
    setBusy('');
    editor.current?.focus();
  }

  async function execute() {
    if (controller.current || !draft.code.trim()) return;
    const current = new AbortController();
    controller.current = current;
    setBusy('Preparando a execução…');
    setOutcome(undefined);
    try {
      const inputs = canEditInput ? [draft.input] : tests.map(c => c.input);
      const results = await runCSharpCases(draft.code, inputs, current.signal, setBusy);
      if (controller.current !== current) return;
      const mismatch = free ? -1 : firstMismatch(tests, results);
      const index = Math.max(0, mismatch);
      const result = results[index];
      if (!result) throw new Error();
      const passed = !free && mismatch < 0;
      if (passed) {
        setSaved(saveStudio(id, draft, true));
        setDraft(readStudio().lessons[id] ?? draft);
      }
      setOutcome({ ...result, passed: free ? undefined : passed,
        ...(mismatch >= 0 && !result.error ? { expected: tests[index].output } : {}),
        ...(inputs.length > 1 && mismatch >= 0 ? { test: index } : {}) });
    } catch {
      if (!current.signal.aborted) setOutcome({ output:'', error:'A execução foi interrompida. Confira a conexão e tente novamente.' });
    } finally {
      if (controller.current === current) {
        controller.current = null;
        setBusy('');
        requestAnimationFrame(() => panel.current?.focus());
      }
    }
  }

  return <section className={'studio' + (embedded ? ' studio-embedded' : '')}>
    {!embedded && <div className="studio-nav">
      <a className="studio-back" href={lessonLink}><ArrowLeft size={17}/> Voltar à aula {n}</a>
      <select aria-label="Escolher aula no editor" value={n}
        onChange={e => { location.href = base + '?visao=editor&inicio=' + e.target.value; }}>
        {guidedIds.map((key, i) => <option key={key} value={i + 1}>{i + 1} · {getGuidedTitle(key)}</option>)}
      </select>
    </div>}
    <div className="studio-heading">
      <Heading>Editor de C#</Heading>
      <div className="studio-modes" role="group" aria-label="Modo do editor">
        {['Desafio', 'Código livre'].map((name, i) => <button type="button" key={name}
          disabled={!!busy} aria-pressed={free === Boolean(i)} onClick={() => {
            if (free !== Boolean(i)) { setFree(Boolean(i)); setOutcome(undefined); }
          }}>{name}</button>)}
      </div>
    </div>
    <p className="studio-task">{free ? 'Teste seu próprio programa de console. Aqui você pode mudar o código e a entrada sem corrigir o desafio.' : challenge.task}</p>
    <div className="studio-grid">
      <div className="studio-main">
        <div className="studio-surface">
          <div className="studio-strip">
            <label htmlFor={codeId}><CodeXml size={18}/> Programa.cs</label>
            <button type="button" disabled={!!busy || (!undo && !hasChanges)}
              onClick={() => undo ? update(undo) : update(initial, draft)}>
              <RotateCcw size={15}/>{undo ? 'Desfazer' : 'Restaurar exemplo'}
            </button>
          </div>
          <textarea id={codeId} className="studio-code" ref={editor} value={draft.code} maxLength={codeLimit}
            rows={Math.min(20, Math.max(6, draft.code.split('\n').length + 1))}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} readOnly={!!busy}
            aria-keyshortcuts="Control+Enter Meta+Enter" onKeyDown={e => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); void execute(); }
            }} onChange={e => update({ ...draft, code:e.target.value })}/>
        </div>
        {canEditInput ? <div className="studio-input">
          <label htmlFor={inputId}>Entrada do teclado</label>
          <textarea id={inputId} value={draft.input} maxLength={inputLimit} readOnly={!!busy} rows={2}
            placeholder="Um valor por linha" spellCheck={false} onChange={e => update({ ...draft, input:e.target.value })}/>
          <small>Cada Console.ReadLine() lê uma linha. Sem texto nem quebra de linha, a leitura devolve null.</small>
        </div> : tests.length > 1 && <p className="studio-tests">Entradas que o editor vai testar {tests.map(c => <code key={c.input}>{c.input}</code>)}</p>}
        <div className="studio-controls">
          {busy ? <button className="studio-run" type="button" onClick={stop}><Square size={15}/> Interromper</button> :
            <button className="studio-run" type="button" disabled={!draft.code.trim()} onClick={execute}><Play size={17} fill="currentColor"/> Executar</button>}
          <small>{!draft.code.trim() ? 'Escreva o código ou restaure o exemplo.' : draft.code.length === codeLimit ? 'Limite de 8.000 caracteres.' :
            saved === false ? 'Salvo só nesta visita. Exporte antes de sair.' : saved ? 'Salvo neste navegador.' : 'Primeiro uso · cerca de 13 MB'}</small>
        </div>
      </div>
      <section className="studio-results" tabIndex={-1} ref={panel} aria-label="Resultado da execução">
        <div className="studio-label"><Terminal size={19}/> Resultado</div>
        <div role="status">{busy || (!outcome && 'Execute para ver o que aparece na tela.')}</div>
        {outcome?.test !== undefined && <p>Entrada do teste {outcome.test + 1} de {tests.length} · <code>{tests[outcome.test].input}</code></p>}
        {outcome && (outcome.output || !outcome.error) && <pre>{outcome.output || 'Sem saída'}</pre>}
        {outcome?.error && <div className="studio-problem">
          {outcome.line && <button type="button" onClick={() => focusLine(outcome.line!)}>Ver linha {outcome.line} do código</button>}
          <p>{explainCompilerError(outcome.error)}</p>
          {/^CS\d+/.test(outcome.error) && <details><summary>Mensagem do compilador</summary><pre>{outcome.error}</pre></details>}
        </div>}
        {failed && outcome.expected !== undefined && <div className="studio-problem">
          <strong>Resultado esperado</strong><pre>{outcome.expected}</pre>
          <p>{explainDifference(outcome.output, outcome.expected)}</p>
        </div>}
        {!free && !outcome?.passed && <details className="studio-hint"><summary><Lightbulb size={17}/> Ver uma pista</summary><p>{challenge.hint}</p></details>}
        {outcome?.passed && <div className="studio-success">
          <strong><Check size={18}/>{tests.length === 1 ? 'A saída está certa.' : 'Os ' + tests.length + ' testes passaram.'}</strong>
          <p>{challenge.check}</p>
          {!embedded && <a href={base + '?visao=plano'} className="studio-return">Ver plano de hoje <ArrowRight size={17}/></a>}
        </div>}
        {draft.completedAt && !outcome?.passed && !free && <small>Você já resolveu uma versão deste desafio.</small>}
      </section>
    </div>
    <details className="studio-help">
      <summary>Como funciona o editor?</summary>
      <p>O C# roda neste navegador. Use dados fictícios. Na primeira execução, o navegador baixa cerca de 13 MB para o compilador. Use Ctrl + Enter ou ⌘ + Enter para executar.</p>
      <p>O desafio compara o texto que sai na tela. Explique como chegou ao resultado para conferir o raciocínio. Os dois modos compartilham o rascunho da aula. Restaurar o exemplo permite desfazer até a próxima edição.</p>
      <p>Use programas curtos de console com até 8.000 caracteres de código e 2.000 de entrada. Para pacotes adicionais, servidores e projetos com vários arquivos, use o .NET no computador.</p>
    </details>
  </section>;
}

export default function CodeStudio({ lessonId, embedded }: Props) {
  const id = guidedIds.includes(lessonId) ? lessonId : guidedIds[0];
  return <Studio key={id} lessonId={id} embedded={embedded}/>;
}
