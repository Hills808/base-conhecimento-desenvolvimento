import type { GuidedLesson } from './guidedCourse';
import type { Workshop } from './guidedWorkshops';

type Unit = GuidedLesson & {
  solutionCases: { input?: string; output: string }[];
  workshop: Workshop;
};
const units: Unit[] = [
  {
    id: 'M01', title: 'Dê um nome a uma tarefa',
    goal: 'Seguir uma chamada e descobrir qual valor chega à função.',
    before: 'Ler duas instruções em sequência e reconhecer um número inteiro.', reviewLesson: 'I05',
    paragraphs: [
      'Imagine um painel que anuncia várias senhas. Em vez de repetir a frase em cada lugar, você pode escrever uma tarefa com um nome e pedir que ela aconteça várias vezes. Chamamos esse trecho reutilizável de função.',
      'Leia Anunciar(12) como “faça a tarefa Anunciar usando 12”. O número que a chamada envia é o argumento. Lá embaixo, int senha dá um nome ao número recebido. Esse nome é o parâmetro.',
      'Ao chegar à chamada, siga até o bloco entre chaves. No fim dele, volte à linha seguinte à chamada. A palavra void indica que essa tarefa termina sem entregar um valor de volta. Ela ainda pode mostrar uma mensagem.'
    ],
    terms: [{ term: 'Função local', meaning: 'Uma tarefa definida dentro de um trecho de código, como neste programa. Um método pertence a um tipo, como WriteLine em Console. Ambos podem receber argumentos.' }],
    code: 'Anunciar(12);\nAnunciar(15);\n\nvoid Anunciar(int senha)\n{\n    Console.WriteLine("Senha " + senha);\n}',
    output: 'Senha 12\nSenha 15',
    explanation: 'O mesmo bloco roda duas vezes. Em cada chamada, senha começa com o número enviado naquela vez. A definição do bloco, sozinha, não anuncia outra senha.',
    prompt: 'Se chamarmos Anunciar(21) uma única vez, o que aparece?', options: ['Senha 12', 'Senha 21', '21 e depois 15'], correct: 1,
    feedback: ['12 pertence à primeira chamada do exemplo. Siga agora o 21.', 'O argumento 21 chega ao parâmetro senha e acompanha o texto.', 'Só há uma chamada nesta pergunta. A saída inclui também a palavra Senha.'],
    hint: 'Substitua senha pelo número entre parênteses da chamada.',
    challenge: 'Escreva uma função Avisar que mostre “Guichê ” e o número recebido. Chame primeiro com 4, depois com 2.',
    answer: 'As chamadas escolhem a ordem. A função pode manter o mesmo nome de parâmetro nas duas vezes.',
    answerCode: 'Avisar(4);\nAvisar(2);\n\nvoid Avisar(int numero)\n{\n    Console.WriteLine("Guichê " + numero);\n}',
    solutionCases: [{output:'Guichê 4\nGuichê 2'}],
    mistake: 'Ler a definição como se fosse mais uma chamada acrescenta uma mensagem inexistente. Conte só as chamadas.', reference:'parameters',
    workshop: {
      trace: [{line:1,observation:'Guarde o ponto de volta. Depois de Anunciar(12), a próxima chamada estará na linha 2.'},{line:4,observation:'Na primeira visita, senha recebe 12.'},{line:6,observation:'A tela ganha a linha Senha 12. Volte à linha 2.'},{line:2,observation:'Agora o argumento vale 15.'},{line:6,observation:'A nova execução acrescenta Senha 15. Fim das chamadas.'}],
      task: {context:'O painel de uma oficina indica a bancada a procurar. Anote a sequência que aparece.',code:'Chamar(8);\nChamar(3);\nvoid Chamar(int lugar)\n{\n    Console.WriteLine("Bancada " + lugar);\n}',output:'Bancada 8\nBancada 3', hint:'Leia as chamadas de cima para baixo e conserve o espaço da frase.', explain:'A primeira chamada leva 8 até lugar. Na segunda chamada, lugar recebe 3.',errors:[{guess:'Bancada 3\nBancada 8',feedback:'O valor da segunda chamada não passa na frente da primeira. Comece no topo.'}]},
      repair:{brief:'A etiqueta deve mostrar o número que chegou. O programa insiste em mostrar a mesma sala.',code:'Sala(9);\nSala(5);\nvoid Sala(int numero)\n{\n    Console.WriteLine(9);\n}',solution:'Sala(9);\nSala(5);\nvoid Sala(int numero)\n{\n    Console.WriteLine(numero);\n}',hint:'A linha de impressão consulta o parâmetro?',tests:[{output:'9\n5'}],explanation:'Imprimir numero usa cada argumento. O valor fixo 9 escondia a falha na primeira chamada.'}
    }
  },
  {
    id:'M02', title:'Receba de volta um resultado', goal:'Distinguir o que volta para o código do que aparece no painel.',
    before:'Acompanhar uma chamada com um número e saber guardar o resultado de uma conta.', reviewLesson:'M01',
    paragraphs:[
      'A fila leva dez minutos e o deslocamento leva mais cinco. Precisamos calcular o tempo completo para usar em outros lugares. Uma função pode fazer a conta e entregar um número a quem pediu.',
      'Leia int ComCaminho(int espera) em duas partes. O primeiro int diz o que a função devolve. Dentro dos parênteses fica o que ela recebe. A linha return espera + 5 calcula o valor e encerra a chamada entregando esse número.',
      'Substitua mentalmente a chamada pelo resultado. A primeira linha passa a valer int total = 15. Até agora a tela continua vazia. É a segunda linha que manda mostrar o número.'
    ],
    code:'int total = ComCaminho(10);\nConsole.WriteLine(total);\n\nint ComCaminho(int espera)\n{\n    return espera + 5;\n}',output:'15',
    explanation:'A conta está dentro da função. A decisão de mostrar o resultado está fora. Você pode usar total em outra conta sem repetir a primeira.',
    prompt:'Se você remover apenas a linha Console.WriteLine(total), o que verá?',options:['10','15','A tela fica sem mensagem'],correct:2,
    feedback:['10 é a entrada da função. Nenhuma linha pede para exibi-la.','15 ainda fica guardado, mas qual instrução o mostraria?','Isso. A função entrega 15 ao programa e a linha que mostrava o valor saiu.'],
    hint:'Procure uma instrução que escreva no console.',
    challenge:'Crie a função Dobrar. Envie 6, guarde o retorno, acrescente 1 e mostre apenas o total final.',
    answer:'A função devolve 12. Quem a chamou soma 1 e mostra 13.', answerCode:'int dobro = Dobrar(6);\nConsole.WriteLine(dobro + 1);\nint Dobrar(int valor)\n{\n    return valor * 2;\n}',
    solutionCases:[{output:'13'}],mistake:'Mostrar um número dentro da função e mostrá-lo de novo fora dela produz duas linhas.',reference:'returns',
    workshop:{
      trace:[{line:1,observation:'A atribuição aguarda o resultado de ComCaminho(10).'},{line:4,observation:'espera vale 10.'},{line:6,observation:'10 + 5 resulta em 15. Volte para a chamada.'},{line:1,observation:'total guarda 15.'},{line:2,observation:'Só agora o console mostra 15.'}],
      task:{context:'Uma compra tem uma taxa fixa e um desconto posterior. Quantas linhas chegam ao cliente?',code:'int comTaxa = SomarTaxa(7);\nConsole.WriteLine(comTaxa - 1);\nint SomarTaxa(int preco)\n{\n    return preco + 3;\n}',output:'9',hint:'Resolva a chamada e depois a subtração na impressão.',explain:'A função devolve 10. A única linha enviada à tela vale 10 menos 1.',errors:[{guess:'10\n9',feedback:'O primeiro número voltou ao código. Há apenas uma impressão.'},{guess:'10',feedback:'A taxa está certa. Ainda falta aplicar o desconto ao mostrar o preço.'}]},
      repair:{brief:'Uma viagem de 4 minutos deveria ter mais 2 de embarque. A conta foi feita, mas o total voltou errado.',code:'Console.WriteLine(Viagem(4));\nint Viagem(int tempo)\n{\n    int total = tempo + 2;\n    return tempo;\n}',solution:'Console.WriteLine(Viagem(4));\nint Viagem(int tempo)\n{\n    int total = tempo + 2;\n    return total;\n}',hint:'Qual dos dois nomes está depois de return?',tests:[{output:'6'}],explanation:'O programa calculou 6 em total e devolvia 4 em tempo. Mude apenas o valor entregue.'}
    }
  },
  {
    id:'M03',title:'Siga uma decisão dentro da função',goal:'Seguir duas chamadas e testar o número exato em que uma regra muda.',
    before:'Ler um retorno, uma comparação e um if.',reviewLesson:'M02',
    paragraphs:[
      'A recepção quer destacar quem esperou 30 minutos ou mais. Uma função que devolve bool pode responder diretamente a uma pergunta com verdadeiro ou falso.',
      'A variável chamada minutos só existe dentro da função deste exemplo. Cada chamada recebe seu próprio número. Essa região onde o nome faz sentido é o seu escopo.',
      'Para ler if (Atrasou(30)), primeiro descubra o que Atrasou devolve. O resultado é verdadeiro, então a mensagem aparece. No segundo uso, o resultado da função vai direto ao console e aparece como False.'
    ],
    code:'if (Atrasou(30))\n{\n    Console.WriteLine("Revisar");\n}\nConsole.WriteLine(Atrasou(29));\n\nbool Atrasou(int minutos)\n{\n    return minutos >= 30;\n}', output:'Revisar\nFalse',
    explanation:'O if usa a resposta para escolher um caminho. A linha 5 imprime a própria resposta da segunda chamada.',
    prompt:'Qual chamada revela a diferença entre > 30 e >= 30?',options:['Atrasou(30)','Atrasou(31)','Atrasou(0)'],correct:0,
    feedback:['Exato. Só a comparação inclusiva aceita 30.','As duas versões aceitam 31. Procure a fronteira.','As duas rejeitam 0. Falta testar o próprio limite.'],
    hint:'Pense no valor que só entra com o sinal de igual.',
    challenge:'Crie a função TemVaga, que aceite apenas quantidades positivas. Confira 0 e 1 e mostre os resultados em linhas separadas.',answer:'Com zero vagas, a função devolve falso. Com uma, devolve verdadeiro.',
    answerCode:'Console.WriteLine(TemVaga(0));\nConsole.WriteLine(TemVaga(1));\nbool TemVaga(int livres)\n{\n    return livres > 0;\n}',solutionCases:[{output:'False\nTrue'}],
    mistake:'Se a função recebe um int, uma alteração local nesse parâmetro não substitui o número guardado por quem chamou.',reference:'functions',
    workshop:{
      trace:[{line:1,observation:'O if precisa da resposta de Atrasou.'},{line:9,observation:'30 entra em 30 ou mais. A função devolve verdadeiro.'},{line:3,observation:'O bloco escreve Revisar.'},{line:5,observation:'Uma segunda chamada começa com 29.'},{line:9,observation:'29 não alcança 30. O retorno agora é falso.'},{line:5,observation:'WriteLine mostra False.'}],
      task:{context:'Um alerta é enviado só quando o estoque cai abaixo de três unidades.',code:'Console.WriteLine(Repor(3));\nif (Repor(2))\n{\n    Console.WriteLine("Comprar");\n}\nbool Repor(int itens)\n{\n    return itens < 3;\n}',output:'False\nComprar',hint:'Teste a igualdade no primeiro uso. Depois siga o if.',explain:'Três está fora do alerta. Dois está dentro, então a segunda linha é a mensagem.',errors:[{guess:'False\nTrue',feedback:'O segundo valor guia o if. Veja qual mensagem existe dentro das chaves.'}]},
      repair:{brief:'A partir de cinco livros, inclusive, a entrega é grátis.',code:'Console.WriteLine(Gratis(4));\nConsole.WriteLine(Gratis(5));\nConsole.WriteLine(Gratis(6));\nbool Gratis(int livros)\n{\n    return livros > 5;\n}',solution:'Console.WriteLine(Gratis(4));\nConsole.WriteLine(Gratis(5));\nConsole.WriteLine(Gratis(6));\nbool Gratis(int livros)\n{\n    return livros >= 5;\n}',hint:'Qual dos três testes falha?',tests:[{output:'False\nTrue\nTrue'}],explanation:'Acrescentar a igualdade inclui o cinco sem mudar os vizinhos.'}
    }
  },
  {
    id:'M04',title:'Reúna os dados de um chamado',goal:'Criar duas fichas do mesmo tipo e localizar os dados de cada uma.',
    before:'Ler números, valores verdadeiro ou falso e atribuições.',reviewLesson:'U06',
    paragraphs:[
      'Um chamado é um pedido de ajuda. Para reconhecer cada pedido, a recepção anota um número, o Id, e se ele continua aberto. Uma classe descreve quais dados uma ficha desse tipo pode ter. Aqui ela se chama Chamado.',
      'Comece pelo fim do exemplo. Cada propriedade tem um tipo e um nome. int Id guarda um número inteiro. bool Aberto guarda verdadeiro ou falso. public permite o acesso no código acima. get permite ler e set permite atribuir.',
      'Volte ao topo. new Chamado cria um objeto, uma ficha concreta. As chaves logo depois dão os valores iniciais. Cada new cria uma ficha diferente. O ponto em segundo.Id escolhe uma propriedade de uma delas.'
    ],
    code:'Chamado primeiro = new Chamado { Id = 101, Aberto = true };\nChamado segundo = new Chamado { Id = 102, Aberto = false };\nConsole.WriteLine(segundo.Id);\nConsole.WriteLine(primeiro.Aberto);\n\nclass Chamado\n{\n    public int Id { get; set; }\n    public bool Aberto { get; set; }\n}',output:'102\nTrue',
    explanation:'O número vem do segundo objeto e a situação vem do primeiro. Definir a classe no fim do arquivo deixa as instruções do programa juntas no início.',
    prompt:'Depois de escrever primeiro.Aberto = false, qual propriedade muda?',options:['segundo.Id','primeiro.Aberto','As duas situações'],correct:1,
    feedback:['Nenhum Id recebeu um novo valor.','A atribuição seleciona a primeira ficha e troca apenas sua situação.','As fichas vieram de duas criações separadas. Só a primeira recebe a alteração.'],
    hint:'Localize o nome antes do ponto e a propriedade depois dele.',
    challenge:'Crie uma classe Sala com uma propriedade inteira Vagas. Crie duas salas com 3 e 6 vagas, altere a primeira para 1 e mostre ambas.',answer:'As duas salas usam a mesma descrição. Cada criação tem seus próprios valores.',
    answerCode:'Sala a = new Sala { Vagas = 3 };\nSala b = new Sala { Vagas = 6 };\na.Vagas = 1;\nConsole.WriteLine(a.Vagas);\nConsole.WriteLine(b.Vagas);\nclass Sala\n{\n    public int Vagas { get; set; }\n}',solutionCases:[{output:'1\n6'}],
    mistake:'Escrever Sala b = a faz os dois nomes apontarem para o mesmo objeto. Para ter outra sala, crie outra com new.',reference:'objects',
    workshop:{
      trace:[{line:8,observation:'Todas as fichas terão um número.'},{line:9,observation:'Cada ficha também informa se está aberta.'},{line:1,observation:'A execução começa aqui. A primeira ficha tem número 101 e está aberta.'},{line:2,observation:'Outra ficha recebe 102 e está fechada.'},{line:3,observation:'Leia o número da segunda ficha.'},{line:4,observation:'Agora consulte a situação da primeira.'}],
      task:{context:'Dois armários têm etiquetas. Um deles é renumerado. Leia as etiquetas na ordem solicitada.',code:'Armario a = new Armario { Numero = 3 };\nArmario b = new Armario { Numero = 7 };\na.Numero = 5;\nConsole.WriteLine(b.Numero);\nConsole.WriteLine(a.Numero);\nclass Armario\n{\n    public int Numero { get; set; }\n}',output:'7\n5',hint:'Anote um número para a e outro para b. Repare qual deles aparece primeiro.',explain:'Só a mudou para 5. A primeira impressão consulta b, que permanece 7.',errors:[{guess:'5\n7',feedback:'Os dois valores estão certos. Confira o nome antes do ponto em cada impressão.'}]},
      repair:{brief:'O segundo ingresso deve ter número 9 sem alterar o primeiro. A equipe usou dois nomes, mas só criou um objeto.',code:'Ingresso a = new Ingresso { Id = 3 };\nIngresso b = a;\nb.Id = 9;\nConsole.WriteLine(a.Id);\nConsole.WriteLine(b.Id);\nclass Ingresso { public int Id { get; set; } }',solution:'Ingresso a = new Ingresso { Id = 3 };\nIngresso b = new Ingresso();\nb.Id = 9;\nConsole.WriteLine(a.Id);\nConsole.WriteLine(b.Id);\nclass Ingresso { public int Id { get; set; } }',hint:'Conte quantas vezes aparece new.',tests:[{output:'3\n9'}],explanation:'A segunda criação separa as fichas. Os parênteses vazios criam um ingresso sem informar argumentos.'}
    }
  },
  {
    id:'M05',title:'Escolha os chamados que devem aparecer',goal:'Passar cada ficha por uma regra e mostrar só quem atende às condições.',
    before:'Percorrer uma coleção com foreach, ler propriedades e combinar duas condições com &&.',reviewLesson:'M04',
    paragraphs:[
      'Uma fila tem dois pedidos. A equipe quer ler o número de cada chamado que continue aberto e esteja esperando há pelo menos 30 minutos. Vamos juntar o que você estudou.',
      'Chamado[] indica uma coleção de fichas. Os colchetes do lado direito reúnem os objetos. Em cada volta do foreach, item aponta para uma ficha. A função recebe essa mesma ficha com o nome pedido.',
      'pedido.Aberto já é uma pergunta com resposta verdadeira ou falsa. O sinal && exige que as duas condições valham para a mesma ficha. Se a primeira falha, a segunda nem precisa ser testada. A lista original continua inteira.'
    ],
    code:'Chamado[] fila = [\n    new Chamado { Id = 101, Aberto = true, Minutos = 30 },\n    new Chamado { Id = 102, Aberto = false, Minutos = 40 }\n];\nforeach (Chamado item in fila)\n{\n    if (Incluir(item))\n    {\n        Console.WriteLine(item.Id);\n    }\n}\nbool Incluir(Chamado pedido)\n{\n    return pedido.Aberto && pedido.Minutos >= 30;\n}\nclass Chamado\n{\n    public int Id { get; set; }\n    public bool Aberto { get; set; }\n    public int Minutos { get; set; }\n}',output:'101',
    explanation:'A ficha 101 está aberta e chegou a 30. A 102 tem uma espera maior, mas está fechada. O mesmo raciocínio servirá para consultar uma lista por meio de uma API.',
    prompt:'Qual nova ficha diferencia essa regra de uma versão que olha só os minutos?',options:['Aberta com 12 minutos','Aberta com 50 minutos','Fechada com 30 minutos'],correct:2,
    feedback:['Ambas as versões rejeitam 12.','Ambas aceitam a ficha aberta de 50 minutos.','Uma regra que só verifica o tempo incluiria esse pedido fechado.'],
    hint:'Encontre um caso que passe no teste do tempo e falhe no outro.',
    challenge:'Adapte a função para mostrar somente os chamados abertos com menos de 30 minutos. Inclua uma ficha aberta com 29 e outra fechada com 29. Preveja a lista antes de testar.',
    answer:'Apenas o novo pedido aberto com 29 passa. O pedido no limite de 30 fica de fora.',
    answerCode:'Chamado[] fila = [\n    new Chamado { Id = 1, Aberto = true, Minutos = 29 },\n    new Chamado { Id = 2, Aberto = false, Minutos = 29 },\n    new Chamado { Id = 3, Aberto = true, Minutos = 30 }\n];\nforeach (Chamado item in fila)\n{\n    if (Incluir(item)) Console.WriteLine(item.Id);\n}\nbool Incluir(Chamado pedido)\n{\n    return pedido.Aberto && pedido.Minutos < 30;\n}\nclass Chamado\n{\n    public int Id { get; set; }\n    public bool Aberto { get; set; }\n    public int Minutos { get; set; }\n}',solutionCases:[{output:'1'}],
    mistake:'O número do chamado e os minutos são inteiros. Trocar um pelo outro pode compilar e produzir a lista errada.',reference:'foreach',
    workshop:{
      trace:[{line:2,observation:'O 101 está aberto e chegou ao limite.'},{line:3,observation:'O 102 está fechado.'},{line:7,observation:'Na primeira volta, item é o 101.'},{line:14,observation:'As duas condições passam. A função devolve verdadeiro.'},{line:9,observation:'O console recebe 101.'},{line:7,observation:'Na segunda volta, item é o 102.'},{line:14,observation:'A primeira condição falha. Nenhuma impressão adicional.'}],
      task:{context:'A biblioteca chama quem tem reserva confirmada e pelo menos um livro.',code:'Reserva[] fila = [\n    new Reserva { Id = 4, Ok = true, Livros = 0 },\n    new Reserva { Id = 7, Ok = true, Livros = 2 },\n    new Reserva { Id = 8, Ok = false, Livros = 1 }\n];\nforeach (Reserva r in fila)\n{\n    if (r.Ok && r.Livros > 0) Console.WriteLine(r.Id);\n}\nclass Reserva\n{\n    public int Id { get; set; }\n    public bool Ok { get; set; }\n    public int Livros { get; set; }\n}',output:'7',hint:'Risque as fichas sem confirmação e depois as que têm zero livros.',explain:'A reserva 4 não tem livros. A 8 não foi confirmada. Só a 7 cumpre as duas regras.',errors:[{guess:'4\n7',feedback:'Confira quantos livros há na reserva 4. A confirmação é só a primeira exigência.'}]},
      repair:{brief:'Para entrar é preciso ter ingresso válido e pelo menos 16 anos. O 1 não tem ingresso e o 2 só tem 15 anos.',code:'Testar(1, false, 17);\nTestar(2, true, 15);\nTestar(3, true, 16);\nvoid Testar(int id, bool valido, int idade)\n{\n    if (valido || idade >= 16) Console.WriteLine(id);\n}',solution:'Testar(1, false, 17);\nTestar(2, true, 15);\nTestar(3, true, 16);\nvoid Testar(int id, bool valido, int idade)\n{\n    if (valido && idade >= 16) Console.WriteLine(id);\n}',hint:'Cada argumento chega ao parâmetro da mesma posição. Procure o sinal que permite passar atendendo a só uma regra.',tests:[{output:'3'}],explanation:'O operador || aceita qualquer condição verdadeira. Com && só entra quem atende às duas.'}
    }
  }
];

export const bridgeLessons = units.map(({ workshop: _, ...lesson }) => lesson);
export const bridgeWorkshops = Object.fromEntries(units.map(unit => [unit.id, unit.workshop]));
