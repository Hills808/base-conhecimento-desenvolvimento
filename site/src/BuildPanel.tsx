import { useId } from 'react';
import type { GuidedAttempt } from './formationProgress';
import { builds, checkBuild, type Draft } from './data/guidedBuild';
import StudyCode from './StudyCode';

export default function BuildPanel({ id, attempt, change }: {
  id: string; attempt: GuidedAttempt; change: (patch: Partial<GuidedAttempt>) => void;
}) {
  const field = useId();
  const task = builds[id];
  const draft = attempt.build ?? { code: task.starter, checked: false, solution: false };
  const save = (patch: Partial<Draft>) => change({ build: { ...draft, ...patch } });
  const result = checkBuild(id, draft.code);
  const checked = draft.checked;
  return <div className="build-panel">
    <p>{task.prompt}</p>
    <label className="formation-note" htmlFor={field}>Meu código C#</label>
    <textarea id={field} rows={id === 'I06' ? 5 : 3} value={draft.code} maxLength={1000} className="course-code-input"
      spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off"
      onChange={e => save({ code: e.target.value, checked: false })} aria-describedby={field + '-scope'} />
    {id === 'I02' && <details className="course-disclosure">
      <summary>Como digitar esses símbolos?</summary>
      <p>Toque no campo entre <code>(</code> e <code>)</code>. Use aspas duplas retas <code>"</code> antes e depois da mensagem. No celular, procure a tecla de números e símbolos. Se o teclado trocar as aspas, mantenha a tecla pressionada para ver outras opções.</p>
      <p>O ponto entre <code>Console</code> e <code>WriteLine</code> liga os dois nomes. O ponto e vírgula <code>;</code> no fim encerra a instrução.</p>
    </details>}
    <div className="course-workshop-actions">
      <button type="button" className={checked && result.ok ? undefined : 'formation-primary'} disabled={!draft.code.trim() || checked}
        onClick={() => save({ checked: true, ...(result.ok ? { passedCode: draft.code } : {}) })}>Testar meu código</button>
    </div>
    <div role="status" aria-live="polite">
      {checked && <div className={'course-feedback' + (result.ok ? ' is-correct' : '')}>
        <strong>{result.message}</strong>
        {result.cases.map(test => <div className="build-result" key={test.start ?? 'aviso'}>
          {test.start !== undefined && <span>Início <b>{test.start}</b></span>}
          <span>Esperado <code>{test.expected}</code></span>
          <span>Seu painel <code>{test.output || 'Linha vazia'}</code></span>
        </div>)}
        {result.ok && <p>{task.why}</p>}
      </div>}
    </div>
    <p id={field + '-scope'} className="course-meta">Simulação com as instruções desta aula, uma por linha. Outras formas válidas de escrever em C# podem ficar de fora. O rascunho fica neste navegador.</p>
    <details className="course-disclosure"><summary>Preciso de uma pista para escrever</summary>
      <p>{task.hint}</p>
      {draft.solution ? <><StudyCode code={task.example} label="Uma forma de resolver" /><p>Feche a pista e tente reconstruir cada linha com suas palavras.</p></> :
        <button type="button" onClick={() => save({ solution: true })}>Comparar com um exemplo</button>}
    </details>
    <details className="course-disclosure">
      <summary>Conferir no computador</summary>
      <p>Com o SDK .NET 10 da aula 7, salve seu código como <code>Painel.cs</code>. Abra o terminal nessa pasta e digite <code>dotnet run --file Painel.cs</code>.</p>
      {id === 'I06' && <p>Troque o 8 inicial por 20 e depois por 99. Salve e execute novamente após cada mudança.</p>}
    </details>
  </div>;
}
