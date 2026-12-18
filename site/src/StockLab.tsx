import { useEffect, useRef, useState } from 'react';
import { runCSharpCases } from './csharpRunner';
import { stockCases, stockStarter } from './stockChallenge';
import { readStock, saveStock, stockKey } from './stockProgress';
import { explainCompilerError } from './data/studioChallenges';
import { sameOutput } from './sameOutput';

export default function StockLab() {
  const [record, setRecord] = useState(readStock);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [undo, setUndo] = useState<string>();
  const active = useRef<AbortController | null>(null);
  const code = record.code ?? stockStarter;
  useEffect(() => {
    function reload(event: Event) {
      if (event instanceof StorageEvent && event.key && event.key !== stockKey) return;
      active.current?.abort();
      setRecord(readStock()); setMessage(''); setResults([]); setUndo(undefined);
    }
    window.addEventListener('storage', reload);
    window.addEventListener('curva-aberta-backup-restored', reload);
    return () => {
      active.current?.abort();
      window.removeEventListener('storage', reload);
      window.removeEventListener('curva-aberta-backup-restored', reload);
    };
  }, []);
  function edit(next: string, previous?: string) {
    saveStock(next); setRecord(readStock()); setUndo(previous); setMessage(''); setResults([]);
  }
  async function execute() {
    if (active.current || !code.trim()) return;
    const run = new AbortController();
    active.current = run;
    setResults([]); setMessage(''); setBusy('Preparando o C#…');
    try {
      const runs = await runCSharpCases(code, stockCases.map(c => c.input), run.signal, setBusy);
      if (run.signal.aborted) return;
      const failure = runs.find(r => r.error);
      if (failure?.error) {
        setMessage((failure.line ? 'Linha ' + failure.line + ' · ' : '') + explainCompilerError(failure.error));
        return;
      }
      if (runs.length !== stockCases.length) throw new Error();
      const outputs = runs.map(r => r.output);
      setResults(outputs);
      const passed = stockCases.filter((c,i) => sameOutput(outputs[i], c.output)).length;
      if (passed === stockCases.length) {
        saveStock(code, true); setRecord(readStock());
        setMessage('Os quatro pedidos passaram. Explique por que usar todo o estoque ainda é uma separação válida.');
      } else setMessage(passed + ' de 4 pedidos passaram. Compare a primeira diferença com o contrato.');
    } catch {
      if (!run.signal.aborted) setMessage('Não foi possível executar. Confira a conexão e tente novamente.');
    } finally {
      active.current = null; setBusy('');
    }
  }
  return <details className="stock-lab">
    <summary>Corrigir e executar a regra de estoque em C#</summary>
    <p>A expedição recusou um pedido que usaria exatamente o saldo disponível. Quando faltam peças, o sistema mostra uma falta negativa. Corrija os dois problemas.</p>
    <p>O programa recebe a quantidade pedida e depois o estoque. Para 3 de 5, escreva <code>200 saldo=2</code>. Para 8 de 5, escreva <code>409 faltam=3</code>. O C# roda neste navegador e simula a resposta da API.</p>
    <label htmlFor="stock-code">Programa de separação</label>
    <textarea id="stock-code" rows={10} value={code} readOnly={!!busy} maxLength={8000} spellCheck={false}
      autoCapitalize="off" onChange={e => edit(e.target.value)} onKeyDown={e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); void execute(); }
      }}/>
    <div className="pro-actions">
      {busy ? <button className="pro-action" onClick={() => active.current?.abort()}>Interromper</button> :
        <button className="pro-action" disabled={!code.trim()} onClick={execute}>Testar quatro pedidos</button>}
      {record.approved && record.approved.code !== code && <button className="pro-link" disabled={!!busy}
        onClick={() => edit(record.approved!.code, code)}>Recuperar código aprovado</button>}
      <button className="pro-link" disabled={!!busy || (undo === undefined && code === stockStarter)}
        onClick={() => undo === undefined ? edit(stockStarter, code) : edit(undo)}>{undo === undefined ? 'Restaurar exemplo' : 'Desfazer'}</button>
    </div>
    <p role="status">{busy || message || (record.approved?.code === code ? 'Versão aprovada anteriormente.' : 'Seu rascunho faz parte da cópia de estudo.')}</p>
    {results.length > 0 && <ol>{stockCases.map((test,i) => {
      const [quantity, stock] = test.input.split('\n');
      const ok = sameOutput(results[i], test.output);
      return <li key={i}><strong>{ok ? 'Passou' : 'Revisar'} · Pedido de {quantity} com {stock} disponíveis</strong>
        <p>Recebido · <code>{results[i].slice(0,120) || 'Sem saída'}</code></p>
        {!ok && <><p>Esperado · <code>{test.output}</code></p><details><summary>Ver pista</summary>{test.hint}</details></>}
      </li>;
    })}</ol>}
  </details>;
}
