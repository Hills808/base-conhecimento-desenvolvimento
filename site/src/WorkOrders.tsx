import { useState } from 'react';
export type WorkOrder = {
  id: string; title: string; brief: string; contract: string; code: string;
  options: string[]; correct: number; proofPrompt: string; proof: number;
  status: number; body: unknown; hints: string[]; explanation: string;
};

export const workOrders: WorkOrder[] = [
  {
    id: 'estoque', title: '01 · Separação de um pedido',
    brief: 'A equipe de expedição da empresa fictícia Horizonte precisa impedir a separação de um pedido quando o estoque não cobre a quantidade. O pedido contém 8 unidades e há 5 disponíveis. Quantidade e estoque são inteiros não negativos.',
    contract: 'POST /pedidos/73/separacao · corpo: { "quantidade": 8 } · estoque disponível: 5. Retorne 409 se faltar estoque; caso contrário, 200 e o saldo restante. Nenhuma alteração real será enviada.',
    code: 'int quantidade = 8;\nint estoque = 5;\nif (/* escolha a condição */)\n    return Conflict(new { faltam = quantidade - estoque });\nreturn Ok(new { saldo = estoque - quantidade });',
    options: ['quantidade > estoque', 'quantidade >= estoque', 'quantidade < estoque'], correct: 0,
    proofPrompt: 'Quantas unidades faltam? Calcule pelo pedido e pelo estoque.', proof: 3,
    status: 409, body: { faltam: 3 },
    hints: ['Compare a quantidade pedida com a disponível. Se forem iguais, a separação pode acontecer.', 'Faltar estoque significa quantidade > estoque. Calcule 8 − 5.', 'Use quantidade > estoque; resposta HTTP 409; faltam 3 unidades.'],
    explanation: 'O pedido excede o estoque em 3 unidades. HTTP 409 comunica o conflito. Com 5 pedidas e 5 disponíveis, a mesma regra permite separar e retorna saldo 0.',
  },
  {
    id: 'cobranca', title: '02 · Fila de cobrança',
    brief: 'A equipe financeira da Horizonte quer listar títulos em aberto com mais de 30 dias de atraso. Dados: #201 aberto, 31 dias; #202 pago, 45 dias; #203 aberto, 30 dias. Escolha a regra que respeita as duas condições.',
    contract: 'GET /titulos?status=aberto&diasAcimaDe=30 · HTTP 200 com uma lista, inclusive [] quando não houver correspondência. Dados e endpoint são fictícios.',
    code: 'var fila = titulos.Where(t =>\n    /* escolha a condição */);\nreturn Ok(fila.Select(t => t.Id));',
    options: ['t.Status == "aberto" || t.DiasAtraso > 30', 't.Status == "aberto" && t.DiasAtraso > 30', 't.Status == "aberto" && t.DiasAtraso >= 30'], correct: 1,
    proofPrompt: 'Qual é o único ID que deve aparecer na resposta?', proof: 201,
    status: 200, body: [201],
    hints: ['O título precisa estar aberto E ultrapassar 30 dias; exatamente 30 não basta.', 'Use && para exigir os dois critérios. Exclua #202 porque foi pago e #203 porque tem 30 dias.', 'Use t.Status == "aberto" && t.DiasAtraso > 30; resposta HTTP 200 com [201].'],
    explanation: 'Somente #201 atende aos dois critérios. O operador || incluiria títulos pagos ou sem o atraso exigido; >= incluiria indevidamente o título #203.',
  },
];

export function validateWorkOrder(order: WorkOrder, choice: number | null, status: string, proof: string): string[] {
  const errors: string[] = [];
  if (choice !== order.correct) errors.push('Revise a condição C#: confira também o caso de igualdade e os dois critérios.');
  if (status.trim() !== String(order.status)) errors.push('Revise o status HTTP de acordo com o contrato.');
  if (!/^\d+$/.test(proof.trim()) || Number(proof.trim()) !== order.proof) errors.push('A evidência numérica ainda não corresponde aos dados da demanda.');
  return errors;
}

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
    <p>Duas demandas fictícias para praticar decisões de operação. Leia o contrato, complete a lógica e apresente evidências. A conferência é uma simulação local: não executa C# nem chama uma API. As respostas ficam apenas nesta sessão da tela e são perdidas ao sair ou recarregar.</p>
    {workOrders.map(order => <OrderExercise key={order.id} order={order}/>)}
  </section>;
}
