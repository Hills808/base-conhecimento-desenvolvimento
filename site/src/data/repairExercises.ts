type Repair = {
  code: string;
  output: string;
  hint: string;
  explanation: string;
  line: number;
  goal: string;
};

type Case = Repair & { solution: string };

function example(code: string, fault: string, correction: string, output: string,
  goal: string, hint: string, explanation: string): Case {
  const line = code.slice(0, code.indexOf(fault)).split('\n').length;
  return { code, output, hint, explanation, line, goal, solution: code.replace(fault, correction) };
}

const exercises: Record<string, [Case, Case]> = {
  CS1002: [
    example('Console.WriteLine("Pedido recebido")', ')', ');', 'Pedido recebido',
      'Corrija e execute o aviso de recebimento.',
      'Confira o que vem depois do parêntese final.',
      'O parêntese fecha a chamada. O ponto e vírgula encerra a instrução.'),
    example('int caixas = 4;\nConsole.WriteLine(caixas)', 'caixas)', 'caixas);', '4',
      'Mostre a quantidade de caixas usando a variável.',
      'Compare o fim das duas instruções.',
      'Assim como a declaração, a chamada de WriteLine termina com ponto e vírgula.'),
  ],
  CS1026: [
    example('Console.WriteLine("Fila aberta";', '";', '");', 'Fila aberta',
      'Faça o programa anunciar a abertura da fila.',
      'Qual sinal faz par com o parêntese de abertura?',
      'O parêntese depois das aspas fecha a chamada antes do ponto e vírgula.'),
    example('int itens = 6;\nConsole.WriteLine((itens + 2) * 3;', '3;', '3);', '24',
      'Calcule o total de três lotes com dois itens extras em cada um.',
      'Conte os pares de parênteses da soma e da chamada.',
      'O primeiro par agrupa a soma. Outro par envolve toda a conta passada a WriteLine.'),
  ],
  CS0103: [
    example('int vagas = 7;\nConsole.WriteLine(vaga);', '(vaga)', '(vagas)', '7',
      'Mostre o valor guardado em vagas.',
      'Compare o final dos dois nomes.',
      'O nome declarado foi vagas. O nome vaga indica outra variável, que não foi declarada.'),
    example('string setor = "Expedicao";\nConsole.WriteLine(Setor);', 'Setor', 'setor', 'Expedicao',
      'Exiba o setor usando a variável declarada.',
      'Compare a primeira letra dos nomes.',
      'C# diferencia maiúsculas e minúsculas. A variável setor começa com s minúsculo.'),
  ],
  CS1010: [
    example('Console.WriteLine("Sala livre\n);', 'livre', 'livre"', 'Sala livre',
      'Exiba o aviso da sala em uma única linha.',
      'Confira se o texto termina antes da quebra de linha.',
      'As aspas depois de livre encerram o texto. O parêntese pode ficar na linha seguinte.'),
    example('int ficha = 8;\nConsole.WriteLine("Ficha \n+ ficha);', '"Ficha ', '"Ficha "', 'Ficha 8',
      'Mostre a palavra Ficha e o número separados por um espaço.',
      'O espaço pertence ao texto. A soma com ficha fica fora das aspas.',
      'Fechar as aspas depois do espaço permite que o operador + junte o texto ao número.'),
  ],
  CS0029: [
    example('int saldo = "12";\nConsole.WriteLine(saldo - 2);', '"12"', '12', '10',
      'Mantenha saldo inteiro e desconte duas unidades.',
      'As aspas fazem o valor ser lido como texto.',
      'Sem aspas, 12 é um número inteiro e pode ser guardado em saldo.'),
    example('string codigo = 405;\nConsole.WriteLine(codigo);', '405', '"405"', '405',
      'Guarde o código como texto e exiba seu valor.',
      'Como você escreveria uma sequência de dígitos do tipo string?',
      'As aspas transformam os dígitos em texto compatível com string. Elas não aparecem na saída.'),
  ],
};

function select(diagnostic: string, variant: number): Case {
  const key = diagnostic.toUpperCase().match(/CS\d{4}\b/)?.[0] ?? '';
  const pair = exercises[key] ?? exercises.CS1002;
  return pair[Math.abs(variant % 2) === 1 ? 1 : 0];
}

export function repairExercise(diagnostic: string, variant: number): Repair {
  const { solution: _, ...exercise } = select(diagnostic, variant);
  return exercise;
}

// Only the test harness needs a reference implementation.
export function repairSolution(diagnostic: string, variant: number): string {
  return select(diagnostic, variant).solution;
}
