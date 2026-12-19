import { useEffect, useRef, useState } from 'react';
import { runCSharpCases } from './csharpRunner';
import { stockCases, stockStarter } from './stockChallenge';
import { billingCases, billingStarter } from './billingChallenge';
import { billingKey, expectedFor, type PersonalCase } from './personalCases';
import { readStock, saveCase, saveStock, stockKey } from './stockProgress';
import { explainCompilerError } from './data/studioChallenges';
import { sameOutput } from './sameOutput';

export default function StockLab({ billing }: { billing: boolean }) {
  const key = billing ? billingKey : stockKey;
  const starter = billing ? billingStarter : stockStarter;
  const cases = billing ? billingCases : stockCases;
  const codeId = billing ? 'billing-code' : 'stock-code';
  const [record, setRecord] = useState(() => readStock(key));
  const [custom, setCustom] = useState<PersonalCase>({input: '', prediction: ''});
  const [report, setReport] = useState('');
  const [customRun, setCustomRun] = useState(false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [undo, setUndo] = useState<string>();
  const active = useRef<AbortController | null>(null);
  const code = record.code ?? starter;
  function changeCase(item: PersonalCase) {
    setCustom(item); setReport('');
  }
  useEffect(() => {
    function reload(event: Event) {
      if (event instanceof StorageEvent && event.key && event.key !== key) return;
      active.current?.abort();
      setRecord(readStock(key)); setMessage(''); setResults([]); setUndo(undefined); setReport('');
    }
    window.addEventListener('storage', reload);
    window.addEventListener('curva-aberta-backup-restored', reload);
    return () => {
      active.current?.abort();
      window.removeEventListener('storage', reload);
      window.removeEventListener('curva-aberta-backup-restored', reload);
    };
  }, [key]);
  function edit(next: string, previous?: string) {
    saveStock(next,false,key); setRecord(readStock(key)); setUndo(previous); setMessage(''); setResults([]); setReport('');
  }
  async function execute(personal = false) {
    if (active.current || !code.trim()) return;
    const input = billing ? custom.input.trim().replace(/[ \t]+/g,' ') : custom.input;
    const expected = expectedFor(input,billing);
    if (personal && !expected) {
      setReport(billing ? 'Use de 1 a 12 linhas com ID positivo único, aberto ou pago e dias inteiros. Use até 9 dígitos por número.' :
        'Preencha os dois campos com inteiros de 0 a 999999999, sem zeros à esquerda.');
      return;
    }
    if (personal && !custom.prediction.trim()) { setReport('Escreva sua previsão antes de executar.'); return; }
    setCustomRun(personal);
    const notify = personal ? setReport : setMessage;
    const run = new AbortController();
    active.current = run;
    if (!personal) setResults([]);
    notify(''); setBusy('Preparando o C#…');
    try {
      const runs = await runCSharpCases(code, personal ? [input + '\n'] : cases.map(c => c.input), run.signal, setBusy);
      if (run.signal.aborted) return;
      const failure = runs.find(r => r.error);
      if (failure?.error) {
        notify((failure.line ? 'Linha ' + failure.line + ' · ' : '') + explainCompilerError(failure.error));
        return;
      }
      if (personal && expected) {
        const output = runs[0].output;
        saveCase(key,{input,prediction:custom.prediction.trim()});
        setRecord(readStock(key));
        setReport([sameOutput(custom.prediction,expected) ? 'Previsão correta.' : 'Revise a previsão.',
          sameOutput(output,expected) ? 'O programa acertou este caso.' : 'Revise o programa.',
          'Regra · ' + expected, 'Programa · ' + (output.slice(0,160) || 'Sem saída')].join('\n'));
        return;
      }
      if (runs.length !== cases.length) throw new Error();
      const outputs = runs.map(r => r.output);
      setResults(outputs);
      const passed = cases.filter((c,i) => sameOutput(outputs[i], c.output)).length;
      if (passed === cases.length) {
        saveStock(code, true,key); setRecord(readStock(key));
        setMessage(billing ? 'As quatro filas passaram. Por que um título pago com 45 dias fica de fora?' : 'Os quatro pedidos passaram. Explique por que usar todo o estoque ainda é uma separação válida.');
      } else setMessage(passed + (billing ? ' de 4 filas passaram.' : ' de 4 pedidos passaram.') + ' Compare a primeira diferença com o contrato.');
    } catch {
      if (!run.signal.aborted) notify('Não foi possível executar. Confira a conexão e tente novamente.');
    } finally {
      active.current = null; setBusy('');
    }
  }
  const [quantity = '', available = ''] = custom.input.split('\n');
  return <details className={billing ? 'billing-lab' : 'stock-lab'}>
    <summary>Corrigir e executar a regra de {billing ? 'cobrança' : 'estoque'} em C#</summary>
    {billing ? <>
      <p>A fila inclui títulos pagos e títulos que acabaram de completar 30 dias. Mantenha apenas os abertos com mais de 30 dias, na ordem recebida.</p>
    <details><summary>Onde começar a investigar?</summary>
      <p>Leia a condição do <code>if</code>. Um operador combina o estado e o atraso. O outro decide se 30 dias já bastam. Teste um título pago com 45 dias e outro aberto com exatamente 30.</p>
    </details>
      <p>Cada linha contém ID, situação e dias de atraso. Para <code>201 aberto 31</code>, escreva <code>200 [201]</code>. Sem correspondências, escreva <code>200 []</code>. A resposta da API é simulada.</p>
    </> : <>
    <p>A expedição recusou um pedido que usaria exatamente o saldo disponível. Quando faltam peças, o sistema mostra uma falta negativa. Corrija os dois problemas.</p>
    <p>O programa recebe a quantidade pedida e depois o estoque. Para 3 de 5, escreva <code>200 saldo=2</code>. Para 8 de 5, escreva <code>409 faltam=3</code>. O C# roda neste navegador e simula a resposta da API.</p>
    </>}
    <label htmlFor={codeId}>{billing ? 'Programa de cobrança' : 'Programa de separação'}</label>
    <textarea id={codeId} rows={10} value={code} readOnly={!!busy} maxLength={8000} spellCheck={false}
      autoCapitalize="off" onChange={e => edit(e.target.value)} onKeyDown={e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); void execute(); }
      }}/>
    <div className="pro-actions">
      {busy ? <button className="pro-action" onClick={() => active.current?.abort()}>Interromper</button> :
        <button className="pro-action" disabled={!code.trim()} onClick={() => execute()}>Testar quatro {billing ? 'filas' : 'pedidos'}</button>}
      {record.approved && record.approved.code !== code && <button className="pro-link" disabled={!!busy}
        onClick={() => edit(record.approved!.code, code)}>Recuperar código aprovado</button>}
      <button className="pro-link" disabled={!!busy || (undo === undefined && code === starter)}
        onClick={() => undo === undefined ? edit(starter, code) : edit(undo)}>{undo === undefined ? 'Restaurar exemplo' : 'Desfazer'}</button>
    </div>
    <p role="status">{busy || message || (record.approved?.code === code ? 'Versão aprovada anteriormente.' : 'Seu rascunho faz parte da cópia de estudo.')}</p>
    <details className="personal-test">
      <summary>Criar meu caso de teste</summary>
      <p>Preveja a resposta antes de rodar. Este teste é independente dos quatro casos de aprovação.</p>
      <fieldset disabled={!!busy}>
        {billing ? <label>Títulos fictícios, um por linha<textarea rows={4} maxLength={600} placeholder={'301 aberto 31\n302 pago 45'} value={custom.input}
          onChange={e => changeCase({...custom,input:e.target.value})}/></label> : <>
          <label>Quantidade pedida<input inputMode="numeric" maxLength={9} value={quantity} onChange={e=>changeCase({...custom,input:e.target.value+'\n'+available})}/></label>
          <label>Estoque disponível<input inputMode="numeric" maxLength={9} value={available} onChange={e=>changeCase({...custom,input:quantity+'\n'+e.target.value})}/></label>
        </>}
        <label>Minha previsão<input value={custom.prediction} maxLength={160} placeholder={billing ? '200 [301]' : '200 saldo=2 ou 409 faltam=3'}
          onChange={e=>changeCase({...custom,prediction:e.target.value})}/></label>
        <button type="button" className="pro-action" disabled={!code.trim()} onClick={()=>execute(true)}>Executar meu teste</button>
      </fieldset>
      <div aria-live="polite">{busy && customRun ? busy : report}</div>
      {record.cases?.length && <details><summary>Repetir um dos seis testes mais recentes</summary>
        {record.cases.map(item=><button className="pro-link" disabled={!!busy} key={item.input} onClick={()=>changeCase(item)}>{item.input.replaceAll('\n',' · ')}</button>)}
      </details>}
    </details>
    {results.length > 0 && <ol>{cases.map((test,i) => {
      const [quantity, stock] = test.input.split('\n');
      const ok = sameOutput(results[i], test.output);
      return <li key={i}><strong>{ok ? 'Passou' : 'Revisar'} · {billing ? 'Fila ' + (i+1) : 'Pedido de ' + quantity + ' com ' + stock + ' disponíveis'}</strong>
        {billing && <pre>{test.input.trim() || 'Fila vazia'}</pre>}
        <p>Recebido · <code>{results[i].slice(0,120) || 'Sem saída'}</code></p>
        {!ok && <><p>Esperado · <code>{test.output}</code></p><details><summary>Ver pista</summary>{test.hint}</details></>}
      </li>;
    })}</ol>}
  </details>;
}
