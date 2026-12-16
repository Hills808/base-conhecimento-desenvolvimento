// Each pair isolates one skill. The .NET examples test runs every version.
export const reinforcementVariants = 2;
export type Exercise = {
  code: string;
  output: string;
  input?: string;
  focusLine: number;
  hint: string;
  explanation: string;
  misconception?: { guess: string; feedback: string };
};

export function reinforcementFor(id: string, variant: number): Exercise {
  const second = variant === 1;
  const seats = second ? 8 : 5;
  const seat = String(seats);
  const message = second ? 'Pátio aberto' : 'Sala livre';
  const name = second ? 'Rui' : 'Eva';
  const show = (expression: string) => 'Console.WriteLine(' + expression + ');';
  const write = (value: string) => show(JSON.stringify(value));
  const exercise = (lines: string[], output: string, focusLine: number, hint: string,
    explanation: string, guess?: string, feedback?: string, input?: string): Exercise => ({
    code: lines.join('\n'), output, focusLine, hint, explanation, input,
    misconception: guess && feedback ? { guess, feedback } : undefined,
  });

  switch (id) {
    case 'I01':
      return exercise([write(message)], message, 1,
        'Leia WriteLine como “mostre uma linha”. Imagine a placa que uma pessoa veria ao chegar.',
        'O computador lê a instrução inteira. No painel aparecem só as palavras que estão entre as aspas.',
        write(message), 'Você copiou a instrução. Escreva só a mensagem que a pessoa vai ler no painel.');
    case 'I02': {
      const greeting = 'Oi, ' + name + '.';
      return exercise([write(greeting)], greeting, 1,
        'Olhe onde terminam as aspas. Quais sinais de pontuação estão dentro delas?',
        'A vírgula, o espaço e o ponto final fazem parte da mensagem. As aspas marcam seus limites.',
        'Oi, ' + name, 'Faltou um sinal logo antes de fechar as aspas.');
    }
    case 'I03': {
      const pair = second ? ['Saída', 'Portão B'] : ['Entrada', 'Portão A'];
      return exercise(pair.map(write), pair.join('\n'), 2,
        'Cada WriteLine começa uma nova linha na tela. Use Enter entre os dois avisos.',
        'O primeiro aviso aparece acima do portão porque a execução segue de cima para baixo.',
        pair.join(' '), 'Os dois avisos estão certos. Use Enter para que o segundo comece em outra linha.');
    }
    case 'I04':
      return exercise([show(second ? '8 + 2' : '"5" + "2"')], second ? '10' : '52', 1,
        'Confira se os dois valores estão entre aspas. Isso muda o papel do sinal de mais.',
        second ? 'Os valores são números. O computador soma oito e dois.' : 'As aspas tornam os dois valores textos. O sinal + junta os caracteres na ordem em que aparecem.',
        second ? '82' : '7', second ? 'Você uniu os dígitos. Procure as aspas antes de decidir se há texto.' : 'Você fez a soma. Observe como os dois dígitos foram escritos entre aspas.');
    case 'I05':
      return exercise(['int vagas = ' + seat + ';', show(second ? '"vagas"' : 'vagas')], second ? 'vagas' : seat, 2,
        'O que está entre parênteses é um nome de variável ou uma palavra entre aspas?',
        second ? 'As aspas pedem o texto literal. O valor guardado fica de fora.' : 'Sem aspas, vagas é o nome usado para buscar o valor guardado na primeira linha.',
        second ? seat : 'vagas', 'Confira se há aspas dentro de WriteLine.');
    case 'I06':
      return exercise(['int vagas = ' + seat + ';', second ? 'vagas = vagas - 1;' : show('vagas - 1'), show('vagas')], second ? '7' : '4\n5', 2,
        'Separe as linhas que exibem um valor das que gravam um valor com =.',
        second ? 'A segunda linha guarda o resultado da subtração. Só a terceira linha mostra um número.' :
          'A segunda linha mostra o resultado da conta. O valor de vagas continua cinco e aparece na última linha.',
        second ? '8' : '4\n4', 'Siga o sinal =. Em qual linha muda o número guardado?');
    case 'I07':
      return exercise([write('Fila ' + seat), show(seat + ' + 1')], 'Fila ' + seat + '\n' + (seats + 1), 2,
        'Imagine que o arquivo já foi salvo e executado. O que está entre aspas? Qual linha contém uma conta?',
        'A primeira linha mostra o nome da fila. Na segunda, o programa resolve a soma antes de exibir o resultado.');
    case 'U06':
      return exercise(['int lugares = ' + seat + ';', show('lugares ' + (second ? '>' : '>=') + ' ' + seat)], second ? 'False' : 'True', 2,
        'Os dois números são iguais. O operador inclui o próprio limite? Uma comparação produz True ou False.',
        second ? 'Oito é igual a oito. Para passar pelo sinal >, o primeiro valor teria de ser maior.' :
          'O sinal >= permite igualdade. Cinco alcança exatamente o limite.',
        seat, 'A instrução mostra se a comparação é verdadeira (True) ou falsa (False).');
    case 'U07':
      return exercise(['int livres = ' + (second ? 3 : 0) + ';', 'if (livres > 0)', '    ' + write('Entrar'), 'else', '    ' + write('Esperar'), write('Fim')],
        (second ? 'Entrar' : 'Esperar') + '\nFim', 6,
        'Escolha um dos avisos com base em livres. Veja se existe outra instrução depois dessa escolha.',
        'O if e o else escolhem um único aviso. O último WriteLine está fora dessa escolha e sempre executa.',
        second ? 'Entrar' : 'Esperar', 'O aviso confere. Confira também a última linha do programa.');
    case 'U08A':
      return exercise(['string? nome = Console.ReadLine();', show('nome == ""')], second ? 'False' : 'True', 2,
        'Conte os caracteres que chegaram antes do Enter. O par de aspas vazio representa um texto com zero caracteres.',
        second ? 'O dígito 0 é um caractere. A linha tem conteúdo, então a comparação com o texto vazio é falsa.' :
          'Chegou uma linha com zero caracteres. ReadLine recebeu o texto vazio e a comparação é verdadeira.',
        undefined, undefined, second ? '0' : '');
    case 'U08':
      return exercise(['string? valor = Console.ReadLine();', 'if (int.TryParse(valor, out int n))', '    ' + show('n + 1'), 'else', '    ' + write('Repetir')],
        second ? 'Repetir' : '13', 2, 'A entrada inteira cabe em um número inteiro? Faça a soma só se a conversão der certo.',
        second ? 'A letra B impede a conversão. O programa segue para o else e pede outra entrada.' :
          'O texto 12 vira o número doze. A soma de mais um produz treze.',
        undefined, undefined, second ? '12B' : '12');
    case 'U09':
      return exercise(['int hora = ' + (second ? 18 : 9) + ';', show('hora >= 9 && hora < 18')], second ? 'False' : 'True', 2,
        'Leia && como “e”. Confira a hora de abertura e a hora de fechamento separadamente.',
        second ? 'Dezoito passa no primeiro teste, mas falha no segundo. Os dois precisam ser verdadeiros.' :
          'Nove já atende ao mínimo e ainda é menor que dezoito. As duas condições são verdadeiras.');
    case 'U10':
      return exercise(['int pontos = 10;', 'if (pontos ' + (second ? '>' : '>=') + ' 10)', '    ' + write('Passou'), 'else', '    ' + write('Aguarde')],
        second ? 'Aguarde' : 'Passou', 2, 'O valor está exatamente no limite. Procure o sinal de igualdade na comparação.',
        second ? 'O operador > exige mais de dez pontos. O programa escolhe o else.' : 'O operador >= aceita o próprio dez. O programa executa o primeiro aviso.');
    case 'U10P':
      return exercise(['if (!int.TryParse(Console.ReadLine(), out int n))', '    ' + write('Digite um número'), 'else if (n < 0)', '    ' + write('Prazo inválido'), 'else', '    ' + write('Prazo aceito')],
        second ? 'Prazo aceito' : 'Prazo inválido', 3, 'Primeiro verifique se o texto representa um inteiro. Depois confira se esse inteiro pode ser um prazo.',
        second ? 'O zero vira um inteiro e está no limite permitido. Ele chega ao último bloco.' :
          'Um negativo também é inteiro, então a conversão funciona. O segundo teste barra o prazo negativo.',
        'Digite um número', 'Até um inteiro negativo pode passar pela conversão. Avalie também a regra para os prazos.', second ? '0' : '-3');
    case 'U11':
      return exercise(['int[] senhas = [15, 27, 32];', show('senhas[' + (second ? 2 : 1) + ']')], second ? '32' : '27', 2,
        'Numere as três posições começando em zero. Depois use o índice entre colchetes.',
        second ? 'As posições são 0, 1 e 2. A última posição guarda 32.' : 'A primeira posição é 0. A posição 1 é a segunda, que guarda 27.',
        second ? '27' : '15', 'A contagem das posições começa em zero. Tente numerar a fila de novo.');
    case 'U12': {
      const start = second ? 1 : 0;
      return exercise(['int[] tempos = [3, 2];', 'int total = ' + start + ';', 'foreach (int t in tempos)', '{', '    total = total + t;', '    ' + show('total'), '}'],
        (start + 3) + '\n' + (start + 5), 6, 'Comece com o total inicial e some um valor por vez. Veja onde o programa mostra a soma.',
        'Na primeira volta, a soma chega a ' + (start + 3) + '. O segundo item acrescenta dois ao total anterior. Cada volta mostra uma linha.',
        String(start + 5), 'Você chegou ao total final. O programa também mostra uma soma na primeira volta.');
    }
    case 'U13':
      return exercise(['int[] salas = [3, 6];', 'for (int i = 0; i < salas.Length; i++)', '    ' + show(second ? 'salas[i]' : 'i')], second ? '3\n6' : '0\n1', 3,
        'Em cada volta, i é a posição e salas[i] é o conteúdo. Qual deles está entre parênteses?',
        second ? 'O índice começa em zero, mas a instrução procura o valor de cada posição e mostra os dois números da lista.' :
          'A instrução pede o próprio índice. O laço passa pelas posições zero e um.',
        second ? '0\n1' : '3\n6', 'Você trocou a posição pelo conteúdo ou vice-versa. Confira a última linha.');
    case 'U14':
      return exercise(['int faltam = ' + seat + ';', 'while (faltam >= 3)', '{', '    faltam = faltam - 3;', '    ' + show('faltam'), '}'],
        second ? '5\n2' : '2', 4, 'Teste antes de cada volta. Se ainda houver três ou mais, subtraia três e mostre o que sobrou.',
        second ? 'Oito vira cinco, que ainda permite outra volta. Depois sobram dois e a repetição para.' :
          'Cinco permite a primeira volta. Depois da retirada ficam dois, que já aparecem antes do próximo teste.');
    case 'U15':
      return exercise(['List<string> fila = ["Ivo", "Sol"];', 'fila.Add("Lia");', 'fila.RemoveAt(' + (second ? '1' : '0') + ');', show(second ? 'fila[0]' : 'fila[1]')],
        second ? 'Ivo' : 'Lia', 3, 'Escreva os três nomes, risque o da posição indicada e numere as posições restantes a partir de zero.',
        second ? 'Sol sai da fila. Ivo continua no começo, na posição zero.' : 'Depois que Ivo sai, Lia avança para a posição 1. A lista ficou com dois nomes.');
    case 'M01':
      return exercise(['Chamar(' + seat + ');', 'void Chamar(int mesa)', '{', '    ' + show('"Mesa " + mesa'), '}'], 'Mesa ' + seat, 1,
        'Leve o número da chamada até o parâmetro mesa. Depois junte a palavra ao número.',
        'Chamar recebe ' + seat + '. O espaço já está no texto e separa a palavra Mesa do número.',
        seat, 'O número confere. Antes dele também aparece uma palavra.');
    case 'M02':
      return exercise(['int valor = MaisUm(' + seat + ');', show('valor + 2'), 'int MaisUm(int n)', '{', '    return n + 1;', '}'], String(seats + 3), 5,
        'Calcule primeiro o valor devolvido por return. Depois volte à linha que mostra o resultado.',
        'A função devolve ' + (seats + 1) + '. Esse valor fica guardado na primeira linha. Só depois o programa soma mais dois e exibe o total.',
        String(seats + 1), 'Você encontrou o retorno da função. Falta seguir o cálculo dentro de WriteLine.');
    case 'M03':
      return exercise(['int pessoas = ' + seat + ';', show('Cabe(pessoas)'), 'bool Cabe(int grupo)', '{', '    return grupo <= 5;', '}'], second ? 'False' : 'True', 5,
        'Substitua grupo pelo número de pessoas e leia <= como “menor ou igual a”.',
        second ? 'Oito pessoas passam do limite de cinco. A função devolve False.' : 'O grupo tem exatamente cinco pessoas. O sinal <= aceita esse limite e a função devolve True.');
    case 'M04':
      return exercise(['Fila a = new Fila { Vagas = 3 };', 'Fila b = new Fila { Vagas = 6 };', 'a.Vagas = 1;', show(second ? 'a.Vagas' : 'b.Vagas'),
        'class Fila', '{', '    public int Vagas { get; set; }', '}'], second ? '1' : '6', 3,
        'Desenhe uma ficha por new. Marque qual delas muda e qual aparece na tela.',
        'A terceira linha só muda a primeira ficha. A fila a fica com uma vaga e a fila b continua com seis.');
    case 'M05':
      return exercise(['Pedido[] fila = [', '    new Pedido { Id = 4, Pago = true },', '    new Pedido { Id = 5, Pago = false },', '    new Pedido { Id = 6, Pago = true }', '];',
        'foreach (Pedido p in fila)', '    if (p.Pago && p.Id >= ' + (second ? '5' : '4') + ')', '        ' + show('p.Id'),
        'class Pedido', '{', '    public int Id { get; set; }', '    public bool Pago { get; set; }', '}'],
        second ? '6' : '4\n6', 7, 'Primeiro risque o pedido sem pagamento. Depois confira o número mínimo exigido pelo filtro.',
        second ? 'O pedido 4 está abaixo do limite. O 5 ainda não foi pago. Só o 6 satisfaz as duas condições.' :
          'Os pedidos 4 e 6 foram pagos e atendem ao limite. O pedido 5 fica de fora porque ainda não foi pago.');
    default:
      throw new Error('Aula desconhecida');
  }
}
