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
