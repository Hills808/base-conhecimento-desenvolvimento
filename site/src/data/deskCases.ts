export const team = {
  lu: { name: 'Lu', role: 'Atendimento' },
  rui: { name: 'Rui', role: 'Qualidade' },
  isa: { name: 'Isa', role: 'Backend' },
};

export type Case = {
  id: string;
  sender: keyof typeof team;
  title: string;
  topic: string;
  level: string;
  minutes: number;
  message: string;
  brief: string;
  replies: Record<keyof typeof team, string>;
  prediction: string;
  options: string[];
  correct: number;
  pair: [string, string];
  actions: [string, string];
  compare: string;
  trace: string;
  challenge: string;
  transfer: string[];
  answer: number;
  feedback: string[];
  explain: string;
  next: string;
};

export const cases: Case[] = [
  {
    id: 'rede', sender: 'lu', title: 'Por que o chamado #102 sumiu?',
    topic: 'Combinar filtros', level: 'Guiado', minutes: 10,
    message: 'O #102 estava na fila de abertos. Quando selecionei a categoria rede, ele desapareceu. Alguém fechou o chamado?',
    brief: 'Compare duas listas da mesma fila e descubra o que tirou o #102 da tela.',
    replies: {
      lu: 'Primeiro pedi todos os abertos. Depois mantive essa seleção e marquei rede. Eu esperava que todo aberto continuasse ali.',
      rui: 'Use a primeira lista como referência. Verifique o status e a categoria do #102 antes de mexer na consulta.',
      isa: 'Depois do sinal de interrogação vêm os parâmetros. O & separa os pares nome=valor. A regra para combinar os dois está no código da rota.',
    },
    prediction: 'Ao pedir abertos de rede, o #102 vai aparecer?',
    options: ['Sim, basta estar aberto.', 'Só se também for de rede.', 'A API vai recusar dois filtros.'], correct: 1,
    pair: ['/chamados?status=aberto', '/chamados?status=aberto&categoria=rede'],
    actions: ['Listar abertos', 'Manter abertos e incluir rede'],
    compare: 'O #102 saiu da lista. Em A ele está aberto, mas pertence a acesso. Em B, só entram os chamados que atendem às duas condições. O #101 e o #104 continuam na tela.',
    trace: 'Para o #102, atendeStatus é verdadeiro e atendeCategoria é falso. O operador && exige as duas condições verdadeiras. O código deixa de adicionar esse item à lista de saída.',
    challenge: 'Sem mudar os dados, qual consulta traria só o #102?',
    transfer: ['?categoria=rede', '?status=fechado&categoria=acesso', '?status=aberto&categoria=acesso'], answer: 2,
    feedback: ['Repare na categoria do #102 em A. Rede manteria o #101 e o #104, além do #103 fechado.', 'O #102 ainda aparece na fila de abertos. Tente manter o status original.', 'Isso. Os dois campos do #102 coincidem. Teste a consulta na bancada para confirmar.'],
    explain: 'Qual campo explica a saída do #102? O que te permite responder à Lu sem afirmar que alguém fechou o chamado?',
    next: 'Repetir com categoria=acesso e comparar os IDs. Em um ambiente real, conferir se as duas leituras viram os mesmos dados.',
  },
  {
    id: 'vazio', sender: 'rui', title: 'Fila vazia ou erro na consulta?',
    topic: 'HTTP 200 e 400', level: 'Com pistas', minutes: 12,
    message: 'A tela avisa “nenhum resultado” tanto para acesso quanto para uma categoria digitada errado. A gente deveria mostrar a mesma coisa?',
    brief: 'Isole um valor inválido e descubra quando a tela deve pedir uma correção.',
    replies: {
      lu: 'Estou olhando só os fechados. Digitei acesso e, na tentativa seguinte, escrevi acessos, no plural.',
      rui: 'Conserve o status entre A e B. Se o corpo for uma lista, conte os itens. Se for um objeto, procure a propriedade erro.',
      isa: 'O contrato permite dois valores exatos em categoria. Confira a enumeração em parameters e veja o que o código faz antes do foreach.',
    },
    prediction: 'Uma busca válida sem correspondências devolve o quê nesta API?',
    options: ['200 com uma lista vazia.', '400 com um aviso.', '404 porque o chamado não existe.'], correct: 0,
    pair: ['/chamados?status=fechado&categoria=acesso', '/chamados?status=fechado&categoria=acessos'],
    actions: ['Fechados de acesso', 'Trocar acesso por acessos'],
    compare: 'Em A, 200 e [] significam que a busca foi aceita e nenhum registro combina. Em B, 400 vem com uma mensagem que pede uma categoria válida. Não dá para contar resultados de uma consulta recusada.',
    trace: 'O servidor valida categoria antes do laço. Com acessos, ele sai em BadRequest. Com acesso, chega ao laço e devolve uma lista que pode ter zero itens.',
    challenge: 'O usuário envia apenas ?status=pausado. Como a tela deve reagir?',
    transfer: ['Mostrar “fila vazia”.', 'Pedir que escolha aberto ou fechado.', 'Tentar de novo até a fila atualizar.'], answer: 1,
    feedback: ['Essa mensagem cabe em 200 com []. Confira se pausado pertence aos valores aceitos.', 'Exato. O problema está no valor informado. O corpo de 400 orienta a correção.', 'Repetir o mesmo valor inválido não muda a regra de validação.'],
    explain: 'Que mensagem você mostraria em cada situação? Cite o status HTTP e o corpo que sustentam as duas escolhas.',
    next: 'Criar dois testes de interface. Verificar estado vazio para 200 com [] e orientação de correção para 400.',
  },
  {
    id: 'prioridade', sender: 'isa', title: 'O filtro de prioridade funciona?',
    topic: 'Contrato e evidência', level: 'Independente', minutes: 15,
    message: 'O produto quer exibir só os chamados de prioridade alta. O campo aparece no JSON e a consulta retorna 200. Já podemos prometer esse filtro?',
    brief: 'Teste uma hipótese sobre a API e entregue uma recomendação que a equipe consiga reproduzir.',
    replies: {
      lu: 'A fila que me interessa é a de abertos de rede. Um único chamado normal nessa lista já faria diferença para mim.',
      rui: 'Compare duas requisições que só diferem em prioridade=alta. Procure um exemplo que derrube a hipótese de que a filtragem funcionou.',
      isa: 'No OpenAPI, procure prioridade na lista de parameters e depois no esquema da resposta. A versão para este teste é 1.0.0.',
    },
    prediction: 'Ao acrescentar prioridade=alta à fila de abertos de rede, o que espera?',
    options: ['Apenas chamados de prioridade alta.', 'Erro de parâmetro inválido.', 'A mesma lista de antes.'], correct: 2,
    pair: ['/chamados?status=aberto&categoria=rede', '/chamados?status=aberto&categoria=rede&prioridade=alta'],
    actions: ['Abertos de rede', 'Acrescentar prioridade alta'],
    compare: 'As duas listas contêm #101 e #104. O #101 tem prioridade normal e contradiz a hipótese de filtro ativo. O campo existe na resposta. A versão 1.0.0 recebe apenas status e categoria como filtros.',
    trace: 'A assinatura da rota recebe status e categoria. Prioridade está no tipo Chamado, mas nenhuma condição lê esse parâmetro. Um 200 sozinho não prova que o servidor aplicou cada filtro.',
    challenge: 'Você testa prioridade=alta em outra fila que só tem chamados de prioridade alta. A lista fica igual. O que isso prova?',
    transfer: ['O teste é inconclusivo. Falta um chamado normal.', 'O servidor certamente ignorou o filtro.', 'O filtro funciona porque todos são de prioridade alta.'], answer: 0,
    feedback: ['Isso. Com todos os itens de prioridade alta, as duas implementações dariam a mesma saída. Use dados mistos.', 'Se todos já fossem de prioridade alta, um filtro correto também manteria a lista.', 'Esses dados também passariam por uma rota que ignora o filtro. Tente refutar sua hipótese.'],
    explain: 'Qual ID é seu contraexemplo? O que o contrato garante hoje e o que você pediria ao time responsável antes de usar esse filtro?',
    next: 'Confirmar versão e ambiente com quem mantém a rota. Propor um parâmetro opcional, acordar valores válidos e testar prioridade alta, normal, omitida e inválida com dados mistos.',
  },
];
