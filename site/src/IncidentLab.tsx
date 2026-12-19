import { useState, useRef, useEffect } from 'react';
import { incidentStarter, incidentCases, hypotheses, incidentHint } from './incidentData';
import { freshIncident, incidentKey, readIncident, saveIncident, type Investigation } from './incidentProgress';
import { runCSharpCases } from './csharpRunner';
import { sameOutput } from './sameOutput';
import { explainCompilerError } from './data/studioChallenges';

export default function IncidentLab() {
  const [draft,setDraft] = useState(() => readIncident() ?? freshIncident());
  const [busy,setBusy] = useState('');
  const [notice,setNotice] = useState('');
  const [outputs,setOutputs] = useState<string[]>([]);
  const active = useRef<AbortController | null>(null);
  const ready = draft.hypothesis === 1;
  function update(patch: Partial<Investigation>) {
    const next = {...draft,...patch};
    saveIncident(next);
    setDraft(next);
  }
  useEffect(() => {
    function reload(event: Event) {
      if (event instanceof StorageEvent && event.key && event.key !== incidentKey) return;
      active.current?.abort();
      setDraft(readIncident() ?? freshIncident()); setNotice(''); setOutputs([]);
    }
    window.addEventListener('storage',reload);
    window.addEventListener('curva-aberta-backup-restored',reload);
    return () => {
      active.current?.abort();
      window.removeEventListener('storage',reload);
      window.removeEventListener('curva-aberta-backup-restored',reload);
    };
  },[]);
  async function run() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy('Preparando o C#…');setNotice('');setOutputs([]);
    try {
      const tests = ready ? incidentCases : incidentCases.slice(0,1);
      const rows = await runCSharpCases(ready ? draft.code : incidentStarter,tests.map(t=>t.input),controller.signal,setBusy);
      if (controller.signal.aborted) return;
      const error = rows.find(row=>row.error);
      if (error?.error) {
        setNotice((error.line ? 'Linha ' + error.line + ' · ' : '') + explainCompilerError(error.error));
        return;
      }
      if (rows.length !== tests.length) throw new Error();
      if (!ready) {
        if (sameOutput(rows[0].output,'200 [702]')) update({reproduced:true});
        else setNotice('O resultado observado não reproduziu o chamado.');
        return;
      }
      setOutputs(rows.map(row=>row.output));
      const passed = tests.every((t,i)=>sameOutput(rows[i].output,t.output));
      update({passed});
      setNotice(passed ? 'Os quatro testes passaram.' : 'Ainda há diferenças. Confira os casos abaixo.');
    } catch {
      if (!controller.signal.aborted) setNotice('Execução indisponível. Confira a conexão e tente novamente.');
    } finally {active.current=null;setBusy('');}
  }
  return <details className="pro-orders incident">
    <summary>Investigar chamado #1042 · Cobrança após pagamento</summary>
    <p>O financeiro informou que o título #702, já pago, voltou à fila com 45 dias de atraso. Somente títulos abertos há mais de 30 dias devem entrar. Investigue com dados fictícios e C# local.</p>
    <h3>1. Reproduza o problema</h3>
    <p>Entrada <code>702 pago 45</code> · Esperado <code>200 []</code></p>
    {draft.reproduced ? <p>Resultado original · <code>200 [702]</code>. O título pago entrou na fila.</p> :
      <button className="pro-action" disabled={!!busy} onClick={run}>Executar versão original</button>}
    <details><summary>Inspecionar programa original</summary><pre>{incidentStarter}</pre></details>
    {draft.reproduced && <fieldset disabled={ready}>
      <legend>2. Qual hipótese explica o resultado?</legend>
      {hypotheses.map((text,i)=><label className="pro-answer" key={text}>
        <input type="radio" name="incident-cause" checked={draft.hypothesis===i}
          onChange={()=>update({hypothesis:i})}/>{text}</label>)}
    </fieldset>}
    {draft.hypothesis !== null && !ready && <p role="status">{incidentHint}</p>}
    {ready && <>
      <h3>3. Corrija a regra e verifique os outros títulos</h3>
      <label htmlFor="incident-code">Programa do chamado #1042</label>
      <textarea id="incident-code" rows={12} maxLength={8000} autoCapitalize="off" spellCheck={false}
        readOnly={!!busy} value={draft.code} onChange={e=>{
          setOutputs([]);setNotice('');update({code:e.target.value,passed:false,submitted:false});
        }}/>
      {!draft.passed && <button className="pro-action" disabled={!!busy || !draft.code.trim()} onClick={run}>Rodar testes de regressão</button>}
    </>}
    {busy && <button className="pro-link" onClick={()=>active.current?.abort()}>Interromper</button>}
    <p role="status">{busy || notice}</p>
    {(draft.passed || outputs.length > 0) && <ol>{incidentCases.map((t,i)=>{
      const actual = outputs[i];
      const match = actual === undefined ? draft.passed : sameOutput(actual,t.output);
      return <li key={i}><strong>{actual === undefined ? 'Aprovação anterior' : match ? 'Passou' : 'Revisar'} · Caso {i+1}</strong>
        <pre>{t.input.trim()}</pre><p>Esperado <code>{t.output}</code>{actual !== undefined && <> · Recebido <code>{actual.slice(0,160) || 'Sem saída'}</code></>}</p>
        {!match && <p>{t.hint}</p>}</li>;
    })}</ol>}
    {draft.passed && <>
      <h3>4. Registre a entrega</h3>
      <label htmlFor="incident-note">Explique a causa, a mudança e qual teste garante que uma cobrança válida continua na fila.</label>
      <textarea id="incident-note" maxLength={1200} rows={4} value={draft.explanation}
        onChange={e=>update({explanation:e.target.value,submitted:false})}/>
      <p>O texto é para sua revisão. A conferência automática cobre as quatro saídas.</p>
      {draft.submitted ? <p role="status">Entrega #1042 registrada no seu estudo.</p> :
        <button className="pro-action" disabled={!draft.explanation.trim()} onClick={()=>update({submitted:true})}>Registrar entrega</button>}
    </>}
  </details>;
}
