import contract from '../../public/lab/api/openapi.json';

const tickets = contract.paths['/chamados'].get.responses['200'].content['application/json'].examples.todos.value;

export const requests = [
  { id: 'rede-fechada', title: 'Chamados de rede já fechados', status: 'fechado', category: 'rede',
    hint: 'Os dois filtros são necessários. Use status para dizer que o chamado está fechado e categoria para indicar rede.',
    explain: 'O 103 é de rede e está fechado. Se o filtro de situação faltar, o 101 e o 104 aparecem também.' },
  { id: 'acesso-aberto', title: 'Pedidos de acesso ainda abertos', status: 'aberto', category: 'acesso',
    hint: 'Consulte a lista de valores aceitos. Use os nomes da API, mesmo que o pedido esteja no plural.',
    explain: 'O 102 é o único de acesso e está aberto. Só acesso traria a mesma lista de hoje, mas também traria um pedido fechado que entrasse amanhã.' },
  { id: 'acesso-fechado', title: 'Pedidos de acesso já fechados', status: 'fechado', category: 'acesso',
    hint: 'Mantenha a categoria do pedido anterior. Mude somente a situação. Há alguma linha que satisfaça os dois filtros?',
    explain: 'O servidor aceitou a consulta. O 102 é de acesso e está aberto. O 103 está fechado e é de rede. Nenhum serve, então a resposta é uma lista vazia.' },
].map(r => ({
  ...r, path: '/chamados?status=' + r.status + '&categoria=' + r.category,
  ids: tickets.filter(t => t.status === r.status && t.categoria === r.category).map(t => t.id)
}));
