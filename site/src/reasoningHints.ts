export const reasoningHints: Record<string, Record<number, string>> = {
  'I05:valor': {
    0: 'Veja qual nome recebe 4 e compare com o nome dentro de WriteLine.',
    2: 'Procure uma linha que some senha e sala. O que há entre os parênteses de WriteLine?',
  },
  'I06:valor': {
    1: 'Depois de exibir a soma, ainda há uma linha com itens à esquerda do sinal de igual. Faça essa conta.',
    2: 'Anote em colunas separadas o que aparece na tela e o que fica em itens. De qual coluna vem o valor para somar 1?',
  },
  'I07:valor': {
    0: 'Troque caixas por 4 na linha de total. Que operação ainda falta fazer?',
    1: 'Olhe à esquerda do sinal de mais. Que número caixas traz da primeira linha?',
  },
  'U06:valor': {
    0: 'Leia >= como “maior ou igual”. Qual parte desse teste você usa quando os números são iguais?',
    2: 'Leia a comparação como uma pergunta de sim ou não. O que uma variável bool guarda?',
  },
  'U07:valor': {
    1: 'Substitua livres por 2 no teste. Se ele passar, execute a linha logo abaixo.',
    2: 'Conte quantas vezes o programa manda tirar uma vaga. Existe algum comando para repetir a retirada?',
  },
  'U07:caminho': {
    1: 'Leia o teste em voz alta. Ter 2 livros é ter mais de 2?',
    2: 'Siga até a chave que fecha o else. Há algum WriteLine depois dela?',
  },
  'U08:valor': {
    0: 'Confira cada caractere de “14”. Há algo que impeça a leitura como número inteiro?',
    1: 'TryParse informa se deu certo e coloca o número na variável após out. Qual deles o WriteLine pede?',
  },
  'U08:caminho': {
    0: 'Tente ler “7B” inteiro como número. O que acontece quando você chega à letra?',
    2: 'Trace um caminho para ok verdadeiro e outro para ok falso. Algum deles passa pelo if e pelo else?',
  },
  'U09:valor': {
    0: 'Confira também o teste à direita de &&. O saldo alcança o mínimo exigido ali?',
    2: 'Veja qual nome aparece em WriteLine. Ele guarda o saldo ou o resultado dos testes?',
  },
  'U09:caminho': {
    0: 'Para entrar no if, os dois testes precisam passar. Comece comparando kits com zero.',
    1: 'Com &&, o segundo teste só acontece se o primeiro passar. Confira se o programa chega à divisão.',
  },
  'U10:caminho': {
    0: 'Coloque 5 no lugar de dias no primeiro teste. Leia o sinal < como “menor que”.',
    1: 'Compare < com <=. Qual desses sinais aparece no teste de “Recente”?',
  },
  'U10P:caminho': {
    0: 'Pense se um inteiro pode ter sinal de menos. Depois lembre que ! inverte o valor de ok.',
    2: 'Antes de chegar ao último else, substitua lote pelo número lido no teste lote < 0.',
  },
  'U11:valor': {
    0: 'Escreva 0 sob o primeiro número da fila e continue numerando as posições.',
    1: 'Coloque um índice sob cada número, começando em 0. Que índice ficou sob 37?',
  },
  'U12:valor': {
    1: 'Separe lote e total em duas colunas. Na última volta, o que já havia em total antes da soma?',
    2: 'Marque os lotes que você já somou. Depois do 5, ainda sobrou algum na lista?',
  },
  'U12:caminho': {
    1: 'Observe o saldo zero. Existe algum teste dentro do foreach que mande pular esse item?',
    2: 'Delimite com o dedo as chaves do foreach. Quais avisos ficam dentro da parte que se repete?',
  },
  'U13:valor': {
    0: 'Antes de somar 3, confira se i < 3 ainda vale quando i chega a 3.',
    2: 'Anote i e soma separadamente. Ao adicionar 2, quanto já estava guardado em soma?',
  },
  'U13:caminho': {
    0: 'Leia i = i + 2 no fim do for. De quanto em quanto o índice avança?',
    1: 'Length é a quantidade de lotes. Teste 4 < lotes.Length antes de visitar essa posição.',
  },
  'U14:valor': {
    0: 'Depois da primeira retirada, volte ao while e teste se ainda dá para tirar 3.',
    1: 'Faça retiradas de 3 em 3. Antes de cada uma, confira se ainda há pelo menos 3.',
  },
  'U14:caminho': {
    0: 'O while testa antes da primeira volta. Substitua carga por 6 e leia a comparação.',
    1: 'Confira se 6 < 6 permite entrar no laço. Depois siga a leitura além da chave que fecha o while.',
  },
  'U15:valor': {
    1: 'Depois de acrescentar 30, risque o item da posição 0 antes de contar.',
    2: 'Desenhe uma caixa por item restante. Count pede o conteúdo da primeira caixa ou a quantidade de caixas?',
  },
  'U15:caminho': {
    0: 'Marque a posição 0 na fila original. Qual dos dois azuis ocupa essa posição?',
    2: 'Numere os dois azuis pela posição. Quantas posições uma chamada de RemoveAt(0) retira?',
  },
  'M02:valor': {
    0: 'O 5 entra na função como dias. Que conta o return faz antes de devolver o valor?',
    2: 'Na expressão dias + 2, substitua dias pelo número entre parênteses em Ajustar(5).',
  },
  'M03:caminho': {
    0: 'Escreva 9 <= 8 e 8 <= 8 lado a lado. Leia <= como “menor ou igual”.',
    1: 'Confira a primeira chamada separadamente. Ao trocar peso por 9, o teste de Cabe passa?',
  },
  'M05:caminho': {
    0: 'Na volta da sala Sol, substitua sala.Livre pelo valor cadastrado. O if permite imprimir o nome?',
    2: 'Localize a chave que encerra o foreach. Que comando vem logo depois do laço?',
  },
};
