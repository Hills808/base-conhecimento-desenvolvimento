// Three small programs per lesson. The reference outputs are run against .NET in CI.
type Drill = { skill: string; code: string; output: string; hint: string; explain: string; input?: string };
export const variantCount = 3;

export function reviewFor(id: string, variant: number): Drill {
  const v = variant % variantCount;
  const n = [4, 7, 9][v];
  const word = ['Porta aberta', 'Pedido pronto', 'Sessão encerrada'][v];
  const name = ['Lia', 'Bia', 'Caio'][v];
  const a = [2, 0, 1][v];
  const threshold = [6, 7, 8][v];
  const show = (expr: string) => 'Console.WriteLine(' + expr + ');';
  const literal = (message: string) => show(JSON.stringify(message));
  const bool = (value: boolean) => value ? 'True' : 'False';
  const make = (skill: string, lines: string[], output: string, hint: string, explain: string, input?: string) =>
    ({ skill, code: lines.join('\n'), output, hint, explain, input });

  switch (id) {
    case 'I01':
      return make('Separar a instrução da mensagem', [literal(word)], word,
        'Imagine que você só vê o painel. Que palavras alguém quis deixar nele?',
        'WriteLine mostra a mensagem entre as aspas. Os símbolos só orientam o computador.');
    case 'I02':
      return make('Identificar onde o texto começa e termina', [literal('Oi, ' + name + '!')], 'Oi, ' + name + '!',
        'Veja em que lado das aspas ficam a vírgula e o ponto de exclamação.',
        'A vírgula, o espaço e a exclamação estão dentro das aspas. Eles também aparecem.');
    case 'I03':
      return make('Seguir instruções na ordem', [literal(name), literal(word)], name + '\n' + word,
        'Cada WriteLine ocupa uma linha. Siga de cima para baixo.',
        'A primeira instrução mostra um nome. A segunda começa uma nova linha e mostra o aviso.');
    case 'I04':
      return make('Distinguir soma de junção de textos', [show('"' + n + '" + "3"'), show(n + ' + 3')], n + '3\n' + (n + 3),
        'Marque os valores que estão entre aspas. Onde há dois números de verdade?',
        'Na primeira linha os caracteres ficam lado a lado. Na segunda o programa calcula uma soma.');
    case 'I05':
      return make('Ler o valor de uma variável', ['int lugares = ' + n + ';', literal('lugares'), show('lugares')], 'lugares\n' + n,
        'Identifique qual linha pede uma palavra e qual procura um valor guardado.',
        'Com aspas aparece a palavra. Sem aspas, o programa busca o número guardado em lugares.');
    case 'I06':
      return make('Perceber quando um valor muda', ['int senha = ' + n + ';', show('senha + 2'), 'senha = senha + 1;', show('senha')], (n + 2) + '\n' + (n + 1),
        'Anote o valor guardado depois de cada linha que tem o sinal de atribuição.',
        'Mostrar uma soma deixa senha como estava. Só a terceira linha grava um novo valor.');
    case 'I07':
      return make('Prever a saída de um programa editado', [literal('Sala ' + n), show(n + ' - 1')], 'Sala ' + n + '\n' + (n - 1),
        'Imagine o programa salvo e executado. Procure duas mensagens.',
        'A sala é um texto. Na linha seguinte, a subtração é feita antes de mostrar o resultado.');
    case 'U06':
      return make('Avaliar uma comparação', ['int itens = ' + n + ';', show('itens >= ' + threshold), show('itens == ' + threshold)], bool(n >= threshold) + '\n' + bool(n === threshold),
        'Teste cada comparação separadamente. Uma delas só aceita igualdade.',
        'O operador >= aceita o limite ou mais. Já == exige o valor exato.');
    case 'U07':
      return make('Escolher o bloco executado', ['int livres = ' + a + ';', 'if (livres > 0)', '{', '    ' + literal('Entrar'), '}', 'else', '{', '    ' + literal('Aguardar'), '}', show('livres')], (a > 0 ? 'Entrar' : 'Aguardar') + '\n' + a,
        'Cubra o bloco que não será executado. Há uma instrução depois das duas chaves.',
        'Só um aviso aparece, mas o número é escrito em qualquer um dos caminhos.');
    case 'U08A': {
      const input = ['ok', '', '0'][v];
      return make('Diferenciar linha vazia e fim da entrada', ['string? dado = Console.ReadLine();', show('dado == ""'), show('dado == "0"')], bool(input === '') + '\n' + bool(input === '0'),
        'A pessoa apertou Enter. Compare o texto recebido com cada par de aspas.',
        'Uma linha vazia tem zero caracteres. Digitar 0 fornece um caractere. Em ambos os casos chegou uma linha.', input);
    }
    case 'U08': {
      const input = ['8', 'oi', '-2'][v];
      return make('Testar se um texto pode virar inteiro', ['string? texto = Console.ReadLine();', 'if (int.TryParse(texto, out int nota))', '{', '    ' + show('nota + 1'), '}', 'else', '{', '    ' + literal('Repetir'), '}'], ['9', 'Repetir', '-1'][v],
        'Primeiro decida se o texto representa um inteiro. Só um bloco usa a soma.',
        'TryParse aceita inteiros, inclusive negativos. Se falhar, o programa pede outra tentativa.', input);
    }
    case 'U09':
      return make('Conferir duas condições juntas', ['int caixas = ' + a + ';', show('caixas > 0 && 6 / caixas >= 4'), show('caixas')], bool(a === 1) + '\n' + a,
        'Teste primeiro o lado esquerdo de &&. Só faça a divisão se ele for verdadeiro.',
        'Com zero caixas a comparação já falha à esquerda. Com caixas disponíveis, cada uma precisa receber pelo menos quatro itens.');
    case 'U10':
      return make('Testar o limite de uma regra', ['int gasto = ' + n + ';', 'if (gasto >= 7)', '{', '    ' + literal('Bônus'), '}', 'else', '{', '    ' + literal('Normal'), '}', show('gasto')], (n >= 7 ? 'Bônus' : 'Normal') + '\n' + n,
        'A condição aceita o próprio limite? Siga até a última instrução.',
        'Sete já dá direito ao bônus. O gasto aparece mesmo quando o bônus não é concedido.');
    case 'U10P': {
      const input = ['-1', '10', '5'][v];
      return make('Separar conversão e validação', ['if (!int.TryParse(Console.ReadLine(), out int dias))', '{', '    ' + literal('Digite o prazo'), '}', 'else if (dias < 0)', '{', '    ' + literal('Inválido'), '}', 'else if (dias >= 10)', '{', '    ' + literal('Longo'), '}', 'else', '{', '    ' + literal('Curto'), '}'], ['Inválido', 'Longo', 'Curto'][v],
        'Um prazo pode ser inteiro e ainda assim ser inválido. Pare no primeiro bloco escolhido.',
        'O programa descarta texto inválido e depois números negativos. Dez dias já entram no prazo longo.', input);
    }
    case 'U11':
      return make('Localizar um item pela posição', ['int[] salas = [12, 9, 21];', show('salas[' + a + ']'), show('salas.Length')], [21, 12, 9][v] + '\n3',
        'Numere as casas começando por zero. Conte as casas separadamente.',
        'As posições são 0, 1 e 2. Length informa a quantidade, que é 3.');
    case 'U12':
      return make('Acompanhar um total a cada volta', ['int[] fila = [2, ' + n + ', 1];', 'int total = 0;', 'foreach (int item in fila)', '{', '    total = total + item;', '    ' + show('total'), '}'], '2\n' + (n + 2) + '\n' + (n + 3),
        'A instrução de mostrar fica dentro do laço. Anote o total a cada passagem.',
        'O total começa em zero. Cada item é somado ao resultado anterior e a soma parcial aparece.');
    case 'U13':
      return make('Distinguir posição de conteúdo', ['int[] lotes = [3, 7, 9];', 'for (int i = 0; i < lotes.Length; i++)', '{', '    if (lotes[i] >= ' + [9, 3, 7][v] + ')', '    {', '        ' + show('i'), '    }', '}'], ['2', '0\n1\n2', '1\n2'][v],
        'Olhe com atenção para o que aparece dentro de WriteLine.',
        'O teste compara o tamanho de cada lote. A saída mostra o índice de cada lote aprovado.');
    case 'U14':
      return make('Saber quando a repetição para', ['int falta = ' + n + ';', 'while (falta >= 3)', '{', '    falta = falta - 3;', '    ' + show('falta'), '}'], ['1', '4\n1', '6\n3\n0'][v],
        'O teste ocorre antes de cada volta. Subtraia antes de registrar a linha.',
        'O laço ainda entra quando faltam três. O último resultado menor que três aparece e impede outra volta.');
    case 'U15':
      return make('Seguir alterações em uma lista', ['List<string> fila = ["Ana", "Eva"];', 'fila.Add("' + name + '");', 'fila.RemoveAt(' + a + ');', show('fila[0]'), show('fila[1]')], ['Ana\nEva', 'Eva\nBia', 'Ana\nCaio'][v],
        'Desenhe três posições depois de Add. Risque uma delas e aproxime as restantes.',
        'RemoveAt retira o item pelo índice. Os nomes que estavam depois dele avançam uma posição.');
    case 'M01':
      return make('Acompanhar uma chamada com parâmetro', ['Avisar(' + n + ');', 'Avisar(2);', 'void Avisar(int sala)', '{', '    ' + show('"Sala " + sala'), '}'], 'Sala ' + n + '\nSala 2',
        'Siga cada chamada até o nome sala. Qual número foi enviado de cada vez?',
        'As duas chamadas usam o mesmo corpo com argumentos diferentes. A definição sozinha não escreve no painel.');
    case 'M02':
      return make('Usar o retorno em outro cálculo', ['int valor = Dobro(' + n + ');', show('valor - 1'), 'int Dobro(int x)', '{', '    return x + x;', '}'], String(n * 2 - 1),
        'Calcule o que a função devolve antes de ler a segunda linha.',
        'O dobro ficou guardado em valor. Só a instrução seguinte mostra algo, já com o desconto de um.');
    case 'M03':
      return make('Aplicar uma regra dentro da função', ['int total = ' + n + ';', show('Cabe(total)'), show('total'), 'bool Cabe(int itens)', '{', '    return itens <= 7;', '}'], bool(n <= 7) + '\n' + n,
        'Leve o valor de total até itens. Procure uma atribuição que mudaria total.',
        'A função devolve o resultado de uma comparação. O número guardado por quem chamou continua igual.');
    case 'M04':
      return make('Ler duas fichas independentes', ['Sala a = new Sala { Vagas = 2 };', 'Sala b = new Sala { Vagas = ' + n + ' };', 'a.Vagas = 1;', show('b.Vagas'), show('a.Vagas'), 'class Sala', '{', '    public int Vagas { get; set; }', '}'], n + '\n1',
        'Desenhe uma ficha a e outra b. Marque em qual delas houve uma mudança.',
        'Cada new cria uma sala. Mudar a primeira ficha não altera a segunda, que é mostrada antes.');
    case 'M05':
      return make('Filtrar fichas com duas condições', ['Pedido[] fila = [', '    new Pedido { Id = 31, Pago = true },', '    new Pedido { Id = 32, Pago = false },', '    new Pedido { Id = 33, Pago = true },', '    new Pedido { Id = 34, Pago = true }', '];', 'foreach (Pedido p in fila)', '{', '    if (p.Pago && p.Id >= ' + [31, 32, 34][v] + ')', '    {', '        ' + show('p.Id'), '    }', '}', 'class Pedido', '{', '    public int Id { get; set; }', '    public bool Pago { get; set; }', '}'], ['31\n33\n34', '33\n34', '34'][v],
        'Risque quem não pagou. Compare os números que sobraram com o limite.',
        'O pedido 32 fica de fora pelo pagamento. Entre os pagos, aparecem os que atingem ou superam o limite, na ordem da fila.');
    default: throw Error('Aula desconhecida');
  }
}
