import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CodeXml, Lightbulb, Play, RotateCcw, Square, Terminal } from 'lucide-react';
import { getGuidedLesson, getGuidedTitle, guidedIds, setupLesson } from './data/guidedCourse';
import { challengeCases, explainCompilerError, explainDifference, firstMismatch, studioChallenges } from './data/studioChallenges';
import { codeLimit, inputLimit, readStudio, saveStudio, studioKey, type StudioLesson, type StudioDraft } from './studioProgress';
import { runCSharpCases } from './csharpRunner';
import './code-studio.css';
import TransferPractice from './TransferPractice';
import { readAdaptive } from './adaptiveStudy';
import { readPractices } from './editorPractice';

type Props = { lessonId: string; embedded?: boolean };
type Outcome = { output: string; error?: string; line?: number; passed?: boolean; expected?: string; test?: number };
const base = import.meta.env.BASE_URL;

function QueuePractice({ test, output }: { test: number; output: string }) {
  const [answer, choose] = useState('');
  const ids = output.trim().split(/\s+/);
  const hint = test === 3 ? 'Sem fichas, o que poderia estar escrevendo uma linha?'
    : test === 2 ? 'Confira cada ficha. Alguma atende às duas condições ao mesmo tempo?'
    : test === 1 ? 'Confira a sequência 83, 12 e 47. Você manteve a ordem e incluiu a espera de 30 minutos?'
    : ids.includes('207') ? 'O 207 está fechado. A espera de 31 minutos basta para incluí-lo?'
    : ids.includes('509') ? 'O 509 está aberto há 29 minutos. Já atingiu o limite?'
    : !ids.includes('102') ? 'O 102 está aberto há exatamente 30 minutos. O que significa “pelo menos”?'
    : 'Compare os IDs impressos com as fichas da entrada, na ordem em que chegaram.';
  return <details className="studio-hint">
    <summary>Praticar com outra fila</summary>
    <p>{hint}</p>
    <fieldset><legend>Na nova fila, qual chamado deve aparecer sozinho?</legend>
      {['731 · aberto há 29 min', '845 · fechado após 30 min', '962 · aberto há 30 min'].map(label =>
        <div key={label}><button type="button" aria-pressed={answer === label} onClick={() => choose(label)}>{label}</button></div>)}
    </fieldset>
    <p role="status">{answer.startsWith('731') ? 'Ainda falta um minuto. Tente outra ficha.'
      : answer.startsWith('845') ? 'O tempo atingiu o limite, mas o chamado está fechado. Tente de novo.'
      : answer ? 'Isso! O 962 está aberto e já atingiu 30 minutos. Agora revise seu programa e execute novamente.' : ''}</p>
  </details>;
}

function Studio({ lessonId: id, embedded }: Props) {
  const inputId = useId(), codeId = useId();
  const lesson = getGuidedLesson(id);
  const challenge = studioChallenges[id];
  const freeInitial = { code: (lesson ?? setupLesson).code, input: lesson?.input ?? '' };
  const challengeInitial = { ...freeInitial, code: challenge.starterCode ?? freeInitial.code };
  const [free, setFree] = useState(false);
  const initial = free ? freeInitial : challengeInitial;
  const [draft, setDraft] = useState<StudioDraft>(() => readStudio().lessons[id] ?? initial);
  const [record, setRecord] = useState<StudioLesson | undefined>(() => readStudio().lessons[id]);
  const [undo, setUndo] = useState<StudioDraft>();
  const [outcome, setOutcome] = useState<Outcome>();
  const [busy, setBusy] = useState('');
  const [saved, setSaved] = useState<boolean>();
  const editor = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLElement>(null);
  const controller = useRef<AbortController | null>(null);
  const n = guidedIds.indexOf(id) + 1;
  const lessonLink = base + '?visao=formacao&inicio=' + n;
  const tests = challengeCases(id);
  const canEditInput = free || id === 'U08A';
  const Heading = embedded ? 'h2' : 'h1';
  const hasChanges = draft.code !== initial.code || draft.input !== initial.input;
  const failed = outcome && !outcome.error && outcome.passed === false;
  const proof = readAdaptive()[id]?.proof;
  const practice = readPractices()[id];
  const level = practice?.proof?.solo || (proof && !proof.helped) ? 2 : practice?.proof || proof || record?.approved ? 1 : 0;
  const trained = practice?.solvedAt && Date.parse(practice.signal) === Date.parse(record?.difficulty?.at ?? '');

  useEffect(() => {
    function reload() {
      controller.current?.abort();
      controller.current = null;
      const stored = readStudio().lessons[id];
      setRecord(stored);
      setDraft((free ? stored?.freeDraft : stored) ?? (free ? freeInitial : challengeInitial));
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
  }, [id, lesson, free]);

  function update(next: StudioDraft, restore?: StudioDraft) {
    setOutcome(undefined);
    setUndo(restore);
    setSaved(saveStudio(id, next, false, free ? 'free' : 'challenge'));
    setRecord(readStudio().lessons[id]);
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
      if (!free && (passed || !result.error || result.line || /CS\d{4}/.test(result.error))) {
        setSaved(saveStudio(id, draft, passed, 'challenge', passed ? undefined : result.error ? 'compiler' : 'output', result.error));
        setRecord(readStudio().lessons[id]);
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
            if (free !== Boolean(i)) {
              const stored = readStudio().lessons[id];
              setFree(Boolean(i)); setDraft((i ? stored?.freeDraft : stored) ?? (i ? freeInitial : challengeInitial));
              setRecord(stored); setOutcome(undefined); setUndo(undefined); setSaved(undefined);
            }
          }}>{name}</button>)}
      </div>
    </div>
    <p className="studio-task">{free ? 'Teste seu próprio programa de console. Aqui você pode mudar o código e a entrada sem corrigir o desafio.' : challenge.task}</p>
    <div className="studio-grid">
      <div className="studio-main">
        <div className="studio-surface">
          <div className="studio-strip">
          {!free && record?.approved && <button type="button" disabled={!!busy} onClick={() => update(record.approved!, draft)}>Recuperar último aprovado</button>}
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
        </div> : tests.length > 1 && <details className="studio-help"><summary>Entradas dos {tests.length} testes</summary>
          {tests.map((c, i) => <div key={i}><small>Teste {i + 1}</small><pre>{c.input || '(sem entrada)'}</pre></div>)}
        </details>}
        <div className="studio-controls">
          {busy ? <button className="studio-run" type="button" onClick={stop}><Square size={15}/> Interromper</button> :
            <button className="studio-run" type="button" disabled={!draft.code.trim()} onClick={execute}><Play size={17} fill="currentColor"/> Executar</button>}
          <small>{!draft.code.trim() ? 'Escreva o código ou restaure o exemplo.' : draft.code.length === codeLimit ? 'Limite de 8.000 caracteres.' :
            saved === false ? 'Não foi possível salvar. Copie o código antes de sair.' : saved ? 'Salvo neste navegador.' : 'Primeiro uso · cerca de 13 MB'}</small>
        </div>
      </div>
      <section className="studio-results" tabIndex={-1} ref={panel} aria-label="Resultado da execução">
        <div className="studio-label"><Terminal size={19}/> Resultado</div>
        <div role="status">{busy || (!outcome && 'Execute para ver o que aparece na tela.')}</div>
        {outcome?.test !== undefined && <div><p>Entrada do teste {outcome.test + 1} de {tests.length}</p><pre>{tests[outcome.test].input || '(sem entrada)'}</pre></div>}
        {outcome && (outcome.output || !outcome.error) && <pre>{outcome.output || 'Sem saída'}</pre>}
        {outcome?.error && <div className="studio-problem">
          {outcome.line && <button type="button" onClick={() => focusLine(outcome.line!)}>Ver linha {outcome.line} do código</button>}
          <p>{explainCompilerError(outcome.error)}</p>
          {/^CS\d+/.test(outcome.error) && <details><summary>Mensagem do compilador</summary><pre>{outcome.error}</pre></details>}
        </div>}
        {failed && outcome.expected !== undefined && <div className="studio-problem">
          <strong>Resultado esperado</strong><pre>{outcome.expected || 'Sem saída'}</pre>
          <p>{explainDifference(outcome.output, outcome.expected)}</p>
          {id === 'M05' && outcome.test !== undefined && <QueuePractice test={outcome.test} output={outcome.output}/>}
          {id !== 'M05' && <TransferPractice id={id} level={level}/>}
        </div>}
        {!free && record?.difficulty && <p>
          {trained ? 'Treino concluído. Aplique a correção ao seu programa e execute novamente.' :
            record.difficulty.kind === 'compiler' ? 'Pratique a leitura do erro em outro programa.' : 'Teste a mesma ideia com outros dados.'}
          {' '}<a href={base + '?visao=reforco&inicio=' + n + '&origem=editor'}>{trained ? 'Rever treino' : 'Treinar esta aula'}</a>
        </p>}
        {!free && !outcome?.passed && <details className="studio-hint"><summary><Lightbulb size={17}/> Ver uma pista</summary><p>{challenge.hint}</p></details>}
        {outcome?.passed && <div className="studio-success">
          <strong><Check size={18}/>{tests.length === 1 ? 'A saída está certa.' : 'Os ' + tests.length + ' testes passaram.'}</strong>
          <p>{challenge.check}</p>
          {!embedded && <a href={base + '?visao=plano'} className="studio-return">Ver plano de hoje <ArrowRight size={17}/></a>}
        </div>}
        {!outcome?.passed && !free && (record?.approved || record?.completedAt) && <small>{record.approved
          ? 'Última aprovação: ' + new Date(record.approved.completedAt).toLocaleString('pt-BR') + '. O rascunho atual não foi necessariamente aprovado.'
          : 'Há uma conclusão antiga registrada, sem código aprovado recuperável.'}</small>}
      </section>
    </div>
    <details className="studio-help">
      <summary>Como funciona o editor?</summary>
      <p>O C# roda neste navegador. Use dados fictícios. Na primeira execução, o navegador baixa cerca de 13 MB para o compilador. Use Ctrl + Enter ou ⌘ + Enter para executar.</p>
      <p>O desafio compara o texto que sai na tela. Explique como chegou ao resultado para conferir o raciocínio. Cada modo guarda seu próprio rascunho por aula. Recuperar o último aprovado restaura o código e a entrada daquela execução. Restaurar ou recuperar permite desfazer até a próxima edição ou troca de modo.</p>
      <p>Use programas curtos de console com até 8.000 caracteres de código e 2.000 de entrada. Para pacotes adicionais, servidores e projetos com vários arquivos, use o .NET no computador.</p>
    </details>
  </section>;
}

export default function CodeStudio({ lessonId, embedded }: Props) {
  const id = guidedIds.includes(lessonId) ? lessonId : guidedIds[0];
  return <Studio key={id} lessonId={id} embedded={embedded}/>;
}
