import { outputLines, sameOutput } from '../sameOutput';

type Test = { input: string; output: string };
type Challenge = { task: string; hint: string; check: string; tests: Test[]; starterCode?: string };
function challenge(task: string, hint: string, check: string, output: string | Test[], starterCode?: string): Challenge {
  return { task, hint, check, tests: typeof output === 'string' ? [{ input: '', output }] : output, starterCode };
}

export const studioChallenges: Record<string, Challenge> = {
  I01: challenge('Troque “Bem-vindo” por “Biblioteca aberta” e execute o programa.',
    'Mude só o que está entre as aspas. Deixe as aspas, os parênteses e o ponto e vírgula no lugar.',
    'Por que as aspas aparecem no código e somem na tela?', 'Biblioteca aberta'),
  I02: challenge('Cumprimente Lia no lugar de Ana e termine com uma exclamação.',
    'Mantenha a vírgula e o espaço depois de Olá. Escreva o ponto de exclamação antes da última aspa.',
    'O que aconteceria se a exclamação ficasse fora das aspas?', 'Olá, Lia!'),
  I03: challenge('Inclua “Conferir dados” entre as duas mensagens do atendimento.',
    'Crie uma instrução Console.WriteLine na linha do meio. Cada chamada mostra uma mensagem.',
    'Como você mudaria a ordem em que as mensagens aparecem?', 'Abrir atendimento\nConferir dados\nConfirmar pedido'),
  I04: challenge('Use 6 e 1 no lugar de 3 e 2 em todas as linhas. Mantenha as aspas de cada exemplo.',
    'Na primeira linha some números. Na segunda, mantenha a conta dentro do texto. Na terceira, junte os dois textos.',
    'Por que a primeira linha mostra 7 e a terceira mostra 61?', '7\n6 + 1\n61'),
  I05: challenge('Comece com 8 pedidos. Deixe as instruções que mostram os resultados como estão.',
    'O valor inicial fica à direita do sinal de igual na primeira linha.',
    'Qual linha mostra o valor e qual mostra o nome escrito literalmente?', '8\npedidos'),
  I06: challenge('Calcule e depois registre a chegada de 4 pedidos, em vez de 2.',
    'Mude o número nas duas somas. Observe em qual delas o novo valor é guardado.',
    'Por que a segunda linha do resultado continua mostrando 3?', '7\n3\n7'),
  I07: challenge('Mostre a palavra “Total” e depois o resultado da soma de 6 com 3.',
    'Escreva o título entre aspas. Deixe a operação da segunda linha sem aspas.',
    'O que mudaria na tela se a conta virasse um texto?', 'Total\n9'),
  U06: challenge('Teste uma espera de 29 minutos, mantendo o limite de 30.',
    'Altere apenas a primeira atribuição. A comparação continua usando 30.',
    'Qual seria o resultado com exatamente 30 minutos?', 'False'),
  U07: challenge('Simule uma sala sem vagas. Mantenha a mensagem de encerramento.',
    'Defina o número de vagas como zero e observe qual bloco é executado.',
    'Por que a última mensagem aparece mesmo quando não há vaga?', 'Lista de espera\nConsulta encerrada'),
  U08A: challenge('Apague o zero da entrada. Deixe o campo vazio e execute sem alterar o programa.',
    'Sem caracteres, não há linha para ler. Se você pressionar Enter no campo, o programa lerá uma linha vazia.',
    'Qual é a diferença entre o fim da entrada e uma linha vazia?', [{ input: '', output: 'False\nTrue' }]),
  U08: challenge('Some 10 minutos à espera informada. Mantenha o aviso para entradas inválidas.',
    'Troque o valor somado após a conversão. Deixe o bloco else para tratar texto inválido.',
    'O que impede o programa de somar minutos quando o texto não é um número?', [
      { input: '12', output: '22' }, { input: '0', output: '10' }, { input: 'oi', output: 'Digite um número inteiro.' },
    ]),
  U09: challenge('Faça a reserva de um grupo de 8 pessoas, mantendo a regra do programa.',
    'Substitua o valor de pessoas por 8. Confira as duas condições antes de executar.',
    'O que aconteceria se a divisão viesse antes da verificação de zero?', 'Grupo pode reservar'),
  U10: challenge('Considere atrasada apenas a espera maior que 30 minutos. Confira o valor no limite.',
    'A comparação que inclui o limite usa dois sinais. Retire o sinal de igualdade dela.',
    'Qual mensagem sairia para uma espera de 31 minutos?', 'Dentro do prazo'),
  U10P: challenge('Mostre “Entrar na fila” quando não houver vagas. Preserve os outros três resultados.',
    'Localize o bloco em que vagas é igual a zero e mude apenas a mensagem desse bloco.',
    'Por que um número negativo pede uma resposta diferente do zero?', [
      { input: '0', output: 'Entrar na fila' }, { input: '1', output: 'Vagas disponíveis' },
      { input: '-1', output: 'Quantidade inválida' }, { input: 'x', output: 'Digite um número inteiro.' },
    ]),
  U11: challenge('Mostre a terceira senha e, em seguida, o tamanho da lista.',
    'A primeira posição é 0. Avance duas posições para chegar à terceira senha.',
    'Por que usar o tamanho como posição causaria erro?', '37\n3'),
  U12: challenge('Acrescente uma espera de 6 minutos ao fim da fila e recalcule o total.',
    'Separe o novo item com uma vírgula antes do colchete final. O foreach já soma todas as esperas.',
    'Por que foi possível adicionar um item sem mexer na soma?', '14'),
  U13: challenge('Mostre as posições com esperas de pelo menos 2 minutos.',
    'Altere o limite dentro do if. Mantenha a impressão do índice, não do tempo.',
    'Que posições ficariam de fora se o limite subisse para 3?', '0\n1'),
  U14: challenge('Leve 3 pessoas por viagem e saia apenas com a lotação completa.',
    'Use a mesma quantidade na condição de parada e no desconto feito a cada viagem.',
    'Por que as duas pessoas restantes não fazem uma nova viagem?', '1\n2'),
  U15: challenge('Mantenha a categoria “rede” no relatório e preserve as demais alterações.',
    'Localize a linha com RemoveAt. Apague essa instrução ou comente a linha com duas barras.',
    'O que acontece com as posições seguintes quando um item sai da lista?', '3\nimpressão\nrede\nacesso'),
  M01: challenge('Depois da senha 15, anuncie a senha 18 usando a mesma função.',
    'Faça outra chamada de Anunciar depois das duas primeiras. Mantenha o corpo da função.',
    'Como a mesma função consegue imprimir três senhas diferentes?', 'Senha 12\nSenha 15\nSenha 18'),
  M02: challenge('A caminhada agora leva 8 minutos. A entrada contém o tempo de espera em minutos. Atualize a função e mostre o total para cada entrada.',
    'Mude a parcela que a função soma à espera antes de devolver o resultado.',
    'Qual é a diferença entre devolver o total e mostrar o total?', [
      { input: '10', output: '18' }, { input: '0', output: '8' }, { input: '27', output: '35' },
    ], `int espera = int.Parse(Console.ReadLine()!);
int total = ComCaminho(espera);
Console.WriteLine(total);

int ComCaminho(int espera)
{
    return espera + 5;
}`),
  M03: challenge('Considere atrasos a partir de 29 minutos. A entrada contém um tempo de espera. Mostre True ou False conforme a regra da função.',
    'Altere apenas o limite da comparação dentro da função. Preveja o resultado para 28, 29 e 30 antes de executar.',
    'Por que testar o número exato do limite ajuda a descobrir erros na comparação?', [
      { input: '29', output: 'True' }, { input: '28', output: 'False' },
      { input: '30', output: 'True' }, { input: '0', output: 'False' },
    ], `int espera = int.Parse(Console.ReadLine()!);
Console.WriteLine(Atrasou(espera));

bool Atrasou(int minutos)
{
    return minutos >= 30;
}`),
  M04: challenge('Mostre o número do primeiro chamado e a situação do segundo.',
    'Use primeiro antes de .Id e segundo antes de .Aberto nas linhas que mostram os valores.',
    'Por que os dois chamados podem ter estados diferentes mesmo com a mesma classe?', '101\nFalse'),
  M05: challenge('Corrija o relatório para mostrar somente os IDs de chamados abertos com espera de pelo menos 30 minutos, na ordem recebida, um por linha. Cada linha da entrada tem ID, estado (true ou false) e minutos, separados por espaços. A leitura das fichas já está preparada. Se ninguém atender à regra, a saída fica vazia.',
    'Revise a função Incluir. O && exige as duas condições. Confira uma ficha aberta de 29 minutos, outra de 30 e uma fechada de 31.',
    'Por que um chamado fechado de 31 minutos e uma fila vazia não devem gerar nenhuma linha?', [
      { input: '207 false 31\n102 true 30\n509 true 29\n304 true 31', output: '102\n304' },
      { input: '83 true 45\n12 true 30\n47 true 60', output: '83\n12\n47' },
      { input: '91 false 30\n44 true 0\n16 false 29', output: '' },
      { input: '', output: '' },
    ], `// Cada linha cria uma ficha: ID, estado e minutos.
List<Chamado> fila = new List<Chamado>();
while (Console.ReadLine() is string linha)
{
    string[] dados = linha.Split(' ');
    fila.Add(new Chamado
    {
        Id = int.Parse(dados[0]),
        Aberto = bool.Parse(dados[1]),
        Minutos = int.Parse(dados[2])
    });
}

foreach (Chamado item in fila)
{
    if (Incluir(item))
    {
        Console.WriteLine(item.Id);
    }
}
bool Incluir(Chamado pedido)
{
    return pedido.Aberto && pedido.Minutos > 30;
}
class Chamado
{
    public int Id { get; set; }
    public bool Aberto { get; set; }
    public int Minutos { get; set; }
}`),
};

export const challengeCases = (id: string) => studioChallenges[id].tests;
export function firstMismatch(tests: Test[], results: { output: string; error?: string }[]) {
  return tests.findIndex((test, i) => !results[i] || results[i].error ||
    (test.output === '' ? results[i].output !== '' : !sameOutput(results[i].output, test.output)));
}
export function explainDifference(actual: string, expected: string) {
  if (!expected.trim()) return 'Nenhuma linha era esperada. Confira a condição que permite escrever na tela.';
  if (!actual.trim()) return 'O programa não mostrou texto. Confira se a execução chega a Console.WriteLine.';
  const a = outputLines(actual), b = outputLines(expected);
  const index = b.findIndex((line, i) => line !== a[i]);
  if (index === -1) return 'O programa mostrou linhas extras. Confira quantas vezes ele escreve na tela.';
  if (a[index] === undefined) return 'Faltou a linha ' + (index + 1) + ' do resultado. Confira a ordem das instruções.';
  const reason = a[index].toLowerCase() === b[index].toLowerCase()
    ? 'Revise as letras maiúsculas e minúsculas.' : 'Compare o que você obteve com o resultado esperado.';
  return 'A primeira diferença está na linha ' + (index + 1) + ' do resultado. ' + reason;
}
const errors: Record<string, string> = {
  CS1002: 'Faltou um ponto e vírgula no fim de uma instrução. Confira também a linha anterior.',
  CS1026: 'Faltou fechar um parêntese. Para cada abertura, procure o fechamento correspondente.',
  CS1003: 'Confira os sinais entre os valores, como a vírgula ou o colchete.',
  CS1513: 'Faltou fechar uma chave. Veja onde o bloco deveria terminar.',
  CS1514: 'Faltou a chave de abertura de um bloco.',
  CS1010: 'O texto chegou ao fim da linha sem fechar as aspas. Complete o par de aspas duplas.',
  CS0029: 'O valor não combina com o tipo da variável. Confira se você guardou texto onde era esperado um número.',
  CS0103: 'O programa não reconheceu um nome. Confira a grafia, as maiúsculas e se o nome foi declarado.',
  CS0117: 'Essa operação não existe com esse nome. Confira as maiúsculas, como em Console.WriteLine.',
  CS1061: 'Esse dado não tem a operação que você tentou usar. Confira o tipo e a grafia.',
  CS0165: 'A variável foi usada antes de receber um valor em todos os caminhos possíveis.',
  CS1525: 'Há uma expressão incompleta. Procure um sinal sem o valor correspondente.',
  CS5001: 'Escreva ao menos uma instrução para o programa executar.',
};
export function explainCompilerError(error: string) {
  const id = /^CS\d+/.exec(error)?.[0];
  return id ? errors[id] ?? 'Confira a instrução indicada e a linha anterior. Compare com o exemplo da aula.' : error;
}
