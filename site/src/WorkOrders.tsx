import { useState } from 'react';
import StockLab from './StockLab';
import { validateWorkOrder, workOrders, type WorkOrder } from './workOrderRules';
import './professional-lab.css';

function OrderExercise({ order }: { order: WorkOrder }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [status, setStatus] = useState('');
  const [proof, setProof] = useState('');
  const [help, setHelp] = useState(0);
  const [checked, setChecked] = useState(false);
  const errors = validateWorkOrder(order, choice, status, proof);
  const changed = () => setChecked(false);
  return <article className="pro-extra" aria-labelledby={'wo-' + order.id}>
    <h3 id={'wo-' + order.id}>{order.title}</h3>
    <StockLab billing={order.id === 'cobranca'}/>
    <p>{order.brief}</p>
    <section className="pro-contract" aria-label="Contrato da demanda"><p>{order.contract}</p></section>
    <pre tabIndex={0} aria-label="Trecho C# para completar"><code>{order.code}</code></pre>
    <form onSubmit={event => { event.preventDefault(); setChecked(true); }}>
      <fieldset><legend>Qual condição completa a regra?</legend>
        {order.options.map((option, index) => <label className="pro-answer" key={option}>
          <input type="radio" name={'wo-rule-' + order.id} checked={choice === index}
            onChange={() => { setChoice(index); changed(); }}/><code>{option}</code>
        </label>)}
      </fieldset>
      <label className="pro-field" htmlFor={'wo-status-' + order.id}>Status HTTP esperado</label>
      <select id={'wo-status-' + order.id} value={status} onChange={event => { setStatus(event.target.value); changed(); }}>
        <option value="">Escolha o status</option><option value="200">200 · Sucesso</option>
        <option value="400">400 · Pedido inválido</option><option value="409">409 · Conflito</option>
        <option value="500">500 · Erro interno</option>
      </select>
      <label className="pro-field" htmlFor={'wo-proof-' + order.id}>{order.proofPrompt}</label>
      <input id={'wo-proof-' + order.id} inputMode="numeric" maxLength={10} value={proof}
        onChange={event => { setProof(event.target.value); changed(); }}/>
      <button className="pro-action" type="submit">Conferir evidências</button>
      <div className="pro-note" role="status" aria-live="polite">
        {checked && (errors.length ? <ul>{errors.map(error => <li key={error}>{error}</li>)}</ul> : <>
          <strong>Evidências conferidas nesta sessão</strong><p>{order.explanation}</p>
          <pre><code>{'HTTP ' + order.status + '\n' + JSON.stringify(order.body, null, 2)}</code></pre>
          <p>Para praticar com autonomia: explique a regra em voz alta e invente outro caso de limite.</p>
        </>)}
      </div>
    </form>
    <button className="pro-link" type="button" disabled={help === order.hints.length}
      onClick={() => setHelp(value => Math.min(value + 1, order.hints.length))}>
      {help === order.hints.length ? 'Todas as ajudas abertas' : 'Abrir ajuda ' + (help + 1) + ' de ' + order.hints.length}
    </button>
    {help > 0 && <ol>{order.hints.slice(0, help).map(hint => <li key={hint}>{hint}</li>)}</ol>}
  </article>;
}

export default function WorkOrders() {
  return <section aria-labelledby="work-orders-title">
    <h2 id="work-orders-title">Da regra C# à resposta da API</h2>
    <p>Use apenas dados fictícios. Os dois editores executam C# no navegador e guardam seus programas e testes. As perguntas de múltipla escolha ficam disponíveis só até sair ou recarregar.</p>
    {workOrders.map(order => <OrderExercise key={order.id} order={order}/>)}
  </section>;
}
