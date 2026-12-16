import { useRef, useState } from 'react';
import contract from '../public/lab/api/openapi.json';
import { requests } from './data/guidedRequests';
import { operation, pathLimit, readDesk, resultFor, simulate, version, writeDesk } from './deskProgress';
import { apiHref } from './deskLinks';
import useDesk, { useStorageWarning } from './useDesk';

const contractFields = contract.components.schemas.Chamado.properties;
const tickets = operation.responses['200'].content['application/json'].examples.todos.value;

function Exercise({ index, advance }: { index: number; advance: () => void }) {
  const task = requests[index];
  const [path, setPath] = useState('/chamados');
  const [guess, setGuess] = useState('');
  const [sent, setSent] = useState(false);
  const [hint, setHint] = useState(false);
  const warning = useStorageWarning();
  const result = simulate(path);
  const rightPath = !('problem' in result) && result.fingerprint === resultFor(task.path).fingerprint;
  const predicted = guess === (task.ids.length ? task.ids.join(', ') : 'nenhum');
  const success = sent && rightPath && predicted;
  const selected = !('problem' in result) && result.status === 200 ? result.body : [];
  const sameList = selected.map(t => t.id).join(',') === task.ids.join(',');
  const hasPriority = !('problem' in result) && new URLSearchParams(result.fingerprint).has('prioridade');

  return <form className="api-experiment api-write" onSubmit={e => {
    e.preventDefault();
    if (!guess || !path.trim()) return;
    setSent(true);
    if (!rightPath || !predicted) return;
    const current = readDesk();
    if (!current.requests?.includes(task.id)) writeDesk({ ...current, requests: [...(current.requests ?? []), task.id] });
  }}>
    <h3>{index + 1}. {task.title}</h3>
    <p>Use os dois filtros do contrato. Escreva só o caminho e os filtros depois de GET. A ordem dos filtros é livre.</p>
    <label htmlFor="request-path"><b>Meu pedido</b></label>
    <div className="api-path"><b>GET</b>
      <textarea id="request-path" rows={2} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
        maxLength={pathLimit} value={path} onChange={e => { setPath(e.target.value.replace(/[\r\n]/g, '')); setSent(false); }}
        aria-describedby="path-guide" />
    </div>
    <p id="path-guide"><small>Simulação local. Use só os dados fictícios da tabela. O texto do pedido não sai deste navegador.</small></p>
    <fieldset>
      <legend>Antes de enviar, qual chamado você espera receber?</legend>
      {[...tickets.map(t => String(t.id)), 'nenhum'].map(id => <label className="api-choice" key={id}>
        <input type="radio" name="previa" checked={guess === id} value={id} onChange={() => { setGuess(id); setSent(false); }} />
        {id === 'nenhum' ? 'Nenhum' : id}
      </label>)}
    </fieldset>
    <div className="api-write-actions">
      <button className="api-action" disabled={!guess || !path.trim()} type="submit">Conferir minha consulta</button>
      <button className="request-hint" type="button" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? 'Fechar pista' : 'Pedir uma pista'}</button>
    </div>
    {hint && <div className="api-result"><p>{task.hint}</p>
      <p>O primeiro filtro começa com <code>?</code>. Ligue o segundo usando <code>&amp;</code>. Cada filtro segue a forma <code>nome=valor</code>.</p>
      <details><summary>Ver uma solução</summary><pre><code>GET {task.path}</code></pre><p>{task.explain}</p></details>
    </div>}
    <div role="status" aria-live="polite">
      {sent && <div className="api-result">
        {'problem' in result ? <><strong>Confira a escrita do pedido</strong>
          <p>{/^get\s/i.test(path.trim()) ? 'O GET já está à esquerda do campo. Comece pelo caminho /chamados.' :
            path.includes('??') || path.split('?').length > 2 ? 'Use ? uma única vez. Entre os filtros, use &.' : result.problem}</p></> :
          result.status === 400 ? <><strong>HTTP 400 · Confira o valor enviado</strong><p>{result.body.erro}</p>
            <p>Compare o valor com a lista de entradas aceitas. Nenhuma busca foi feita.</p></> :
          <>
            <strong>HTTP 200 · {selected.length ? (selected.length === 1 ? 'Voltou o número ' : 'Voltaram os números ') + selected.map(t => t.id).join(', ') : 'Lista vazia'}</strong>
            <pre><code>{JSON.stringify(selected, null, 2)}</code></pre>
            {success ? <><strong>O pedido e a previsão conferem.</strong><p>{task.explain}</p>
              <p><small>{warning ? 'O registro pode ficar só nesta visita. Exporte seu estudo antes de sair.' : 'Pedido registrado em Meu projeto.'}</small></p></> :
              hasPriority ? <p>Prioridade aparece na resposta, mas esta versão da API ignora esse filtro. Use apenas os parâmetros do contrato.</p> :
              !rightPath ? <p>{sameList ? 'Os números coincidiram por causa dos dados de hoje. Uma fila diferente pode mudar o resultado. ' : ''}
                {new URLSearchParams(result.fingerprint).get('status') !== task.status ? 'Confira o filtro de situação (status).' : 'Confira o filtro de categoria.'} O pedido exige as duas condições juntas.</p> :
              <p>Os dois filtros estão certos. Reveja a previsão comparando a situação e a categoria na mesma linha da tabela.</p>}
          </>}
      </div>}
    </div>
    {success && <div className="api-write-actions">
      <button type="button" className="api-action" onClick={advance}>{index + 1 < requests.length ? 'Próximo pedido' : 'Refazer desde o primeiro'}</button>
      {index === requests.length - 1 && <a className="api-next" href={apiHref + '&parte=criar'}>Criar a API em C# →</a>}
    </div>}
  </form>;
}

export default function RequestLab() {
  const { requests: completed = [] } = useDesk();
  const [index, setIndex] = useState(() => {
    const requested = new URLSearchParams(location.search).get('pedido');
    const selected = requests.findIndex(task => task.id === requested);
    return selected >= 0 ? selected : Math.max(0, requests.findIndex(task => !completed.includes(task.id)));
  });
  const ref = useRef<HTMLDivElement>(null);
  function select(value: number) {
    setIndex(value);
    requestAnimationFrame(() => ref.current?.focus());
  }
  return <>
    <h2>Do pedido em português à consulta</h2>
    <p>Imagine que você abriu o Swagger, uma tela para consultar a documentação da API. O contrato descreve o que você pode enviar e o que pode receber. Abaixo estão os dados do contrato da oficina.</p>
    <section className="request-contract">
      <h3>GET /chamados</h3>
      <p>{operation.summary} · versão {version}</p>
      <b>Parameters · entradas aceitas</b>
      <ul>{operation.parameters.map(p => <li key={p.name}><code>{p.name}</code> · {p.schema.enum.join(' ou ')} {p.required ? '(obrigatório)' : '(opcional)'}</li>)}</ul>
      <p><b>Responses · o que pode voltar</b></p>
      <p>Para cada chamado, o corpo da resposta traz <code>{Object.keys(contractFields).join(', ')}</code>. Um campo de resposta só serve como filtro se a API aceitar essa entrada.</p>
      <details><summary>Como montar um pedido no Bruno?</summary>
        <p>O Bruno é um programa para enviar pedidos e ler as respostas. Na próxima etapa, você vai iniciar a API no computador. Com ela ligada, escolha GET e junte o endereço local ao caminho da consulta.</p>
        <pre><code>http://127.0.0.1:5081/chamados?status=aberto&amp;categoria=rede</code></pre>
        <p>Leia cada parte. O endereço aponta para sua máquina. Depois de <code>/chamados</code>, o sinal <code>?</code> inicia o primeiro filtro e <code>&amp;</code> separa o segundo. O pedido acima busca abertos de rede.</p>
      </details>
    </section>
    <div ref={ref} tabIndex={-1} className="request-progress"><strong>{completed.length} de {requests.length} pedidos conferidos</strong>
      <div>{requests.map((r,i) => <button key={r.id} type="button" aria-current={i === index ? 'step' : undefined}
        onClick={() => select(i)} aria-label={'Pedido ' + (i + 1) + (completed.includes(r.id) ? ', conferido' : '')}>{i + 1}</button>)}</div>
    </div>
    <table className="request-tickets">
      <caption>Fila antes da consulta</caption>
      <thead><tr><th scope="col">ID</th><th scope="col">Situação</th><th scope="col">Categoria</th></tr></thead>
      <tbody>{tickets.map(t => <tr key={t.id}><th scope="row">{t.id}</th><td>{t.status}</td><td>{t.categoria}</td></tr>)}</tbody>
    </table>
    <Exercise key={index} index={index} advance={() => select((index+1)%requests.length)}/>
    <p><a href={apiHref + '&parte=consultar'}>Voltar aos filtros com menus</a></p>
  </>;
}
