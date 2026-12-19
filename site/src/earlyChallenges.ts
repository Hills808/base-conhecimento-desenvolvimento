import type { Challenge } from './reasoning';

export const earlyChallenges: Record<string, Challenge[]> = {
  I01: [
    {
      kind: "erro",
      code: "Console.WriteLine(\"Porta aberta\");",
      question: "A tela deve dizer “Porta fechada”. Onde está o erro?",
      options: [
        "No nome WriteLine",
        "Na palavra “aberta”",
        "Na palavra “Porta”"
      ],
      correct: 1,
      hint: "Compare as duas mensagens palavra por palavra.",
      explanation: "Trocar “aberta” por “fechada” produz a mensagem pedida.",
      line: 1
    }
  ],
  I02: [
    {
      kind: "erro",
      code: "Console.WriteLine(\"Sala B!\");",
      question: "A placa deve mostrar exatamente “Sala B”. O que sobra?",
      options: [
        "O espaço",
        "A letra B",
        "A exclamação"
      ],
      correct: 2,
      hint: "Observe o último caractere antes das aspas finais.",
      explanation: "O sinal ! fica dentro das aspas e aparece na placa.",
      line: 1
    }
  ],
  I03: [
    {
      kind: "erro",
      code: "Console.WriteLine(\"Enviar\");\nConsole.WriteLine(\"Revisar\");",
      question: "O roteiro deve mostrar Revisar e depois Enviar. Como corrigir?",
      options: [
        "Inverter as linhas",
        "Repetir a segunda linha",
        "Apagar a primeira linha"
      ],
      correct: 0,
      hint: "Leia de cima para baixo.",
      explanation: "Enviar aparece primeiro porque está na primeira linha. Inverter as instruções mantém as duas etapas na ordem pedida.",
      line: 1
    }
  ],
  I04: [
    {
      kind: "erro",
      code: "Console.WriteLine(\"4\" + \"5\");",
      question: "Queremos somar quatro fichas com cinco. Qual expressão corrige o cálculo?",
      options: [
        "\"4 + 5\"",
        "4 + 5",
        "\"45\""
      ],
      correct: 1,
      hint: "Veja se cada parcela é um número ou um texto.",
      explanation: "Com aspas, o + junta os textos em 45. Sem aspas, soma os números e produz 9.",
      line: 1
    }
  ],
  I05: [
    {
      kind: "erro",
      code: "int caixas = 7;\nConsole.WriteLine(\"caixas\");",
      question: "A tela deve acompanhar a quantidade guardada. O que deve ficar entre os parênteses?",
      options: [
        "7",
        "\"7\"",
        "caixas"
      ],
      correct: 2,
      hint: "Imagine que amanhã a quantidade mude para 8.",
      explanation: "Sem aspas, caixas consulta o valor guardado. As duas outras opções sempre mostram 7.",
      line: 2
    }
  ],
  I06: [
    {
      kind: "erro",
      code: "int selos = 6;\nConsole.WriteLine(selos + 3);\nConsole.WriteLine(selos);",
      question: "A primeira saída simula a chegada de três selos. A segunda deve confirmar o novo estoque. O que inserir entre as impressões?",
      options: [
        "selos = 3;",
        "selos = selos + 3;",
        "selos = selos + 6;"
      ],
      correct: 1,
      hint: "Confira se a soma já é feita ao imprimir.",
      explanation: "A primeira impressão calcula 9 e mantém 6 guardado. A atribuição soma 3 ao estoque e guarda 9 para a segunda impressão.",
      line: 2
    }
  ],
  I07: [
    {
      kind: "erro",
      code: "Console.WriteLine(\"Total\");\nConsole.WriteLine(\"8 + 1\");",
      question: "Ao executar, a segunda linha mostra a conta por escrito. Como exibir o resultado calculado?",
      options: [
        "Retirar as aspas da conta",
        "Inverter as instruções",
        "Retirar os espaços da conta"
      ],
      correct: 0,
      hint: "Observe o que está entre aspas na segunda instrução.",
      explanation: "Ao executar Console.WriteLine(8 + 1); o programa calcula a soma e mostra 9 abaixo de Total.",
      line: 2
    }
  ],
  U06: [
    {
      kind: "erro",
      code: "int peso = 12;\nbool pesado = peso > 12;\nConsole.WriteLine(pesado);",
      question: "A partir de 12 kg, inclusive, a caixa é pesada. Qual comparação corrige a regra?",
      options: [
        "peso < 12",
        "peso == 12",
        "peso >= 12"
      ],
      correct: 2,
      hint: "Teste mentalmente 12 e 13 kg.",
      explanation: "O sinal > exclui 12. Com >=, tanto 12 quanto valores maiores atendem à regra.",
      line: 2
    }
  ],
  U07: [
    {
      kind: "erro",
      code: "int saldo = 0;\nif (saldo >= 0)\n{\n    Console.WriteLine(\"Usar crédito\");\n}\nelse\n{\n    Console.WriteLine(\"Recarregar\");\n}",
      question: "Só um saldo positivo permite usar crédito. Qual condição corrige o erro?",
      options: [
        "saldo == 0",
        "saldo > 0",
        "saldo < 0"
      ],
      correct: 1,
      hint: "O zero deve ir para o else.",
      explanation: "Com >=, zero entra no if. O sinal > aceita apenas valores positivos.",
      line: 2
    },
    {
      kind: "caminho",
      code: "int livros = 2;\nif (livros > 2)\n{\n    Console.WriteLine(\"Levar sacola\");\n}\nelse\n{\n    Console.WriteLine(\"Levar na mão\");\n}\nConsole.WriteLine(\"Fim\");",
      question: "Em que ordem aparecem as mensagens?",
      options: [
        "Levar na mão → Fim",
        "Levar sacola → Fim",
        "Só Levar na mão"
      ],
      correct: 0,
      hint: "Veja onde termina o else.",
      explanation: "Dois não é maior que dois. O else mostra Levar na mão e a instrução fora dos blocos mostra Fim.",
      line: 2
    }
  ],
  U08: [
    {
      kind: "erro",
      code: "string? texto = \"42\";\nbool ok = int.TryParse(texto, out int lote);\nif (ok)\n{\n    Console.WriteLine(\"Formato inválido\");\n}\nelse\n{\n    Console.WriteLine(\"Número lido\");\n}",
      question: "O aviso de formato deve aparecer só quando a conversão falhar. Como corrigir para qualquer texto?",
      options: [
        "Mostrar o aviso nos dois blocos",
        "Remover o else",
        "Trocar as mensagens de lugar"
      ],
      correct: 2,
      hint: "O que significa ok ser verdadeiro?",
      explanation: "TryParse devolve true quando lê um inteiro. Nesse caso, o if deve informar Número lido e o else deve ficar com o aviso.",
      line: 3
    },
    {
      kind: "caminho",
      code: "string? texto = \"7B\";\nbool ok = int.TryParse(texto, out int lote);\nif (ok)\n{\n    Console.WriteLine(\"Lote aceito\");\n}\nelse\n{\n    Console.WriteLine(\"Rever código\");\n}",
      question: "Qual mensagem aparece?",
      options: [
        "Lote aceito",
        "Rever código",
        "As duas mensagens"
      ],
      correct: 1,
      hint: "Examine o texto inteiro, inclusive a última letra.",
      explanation: "7B contém uma letra. A conversão falha, ok fica falso e o else mostra Rever código.",
      line: 2
    }
  ],
  U08A: [
    {
      kind: "erro",
      code: "string? recado = \"\";\nConsole.WriteLine(recado == null);",
      question: "Queremos detectar um texto com zero caracteres. Qual teste deve substituir o atual?",
      options: [
        "recado == \"\"",
        "recado == \" \"",
        "recado == \"null\""
      ],
      correct: 0,
      hint: "Um espaço também conta como caractere.",
      explanation: "O texto vazio existe e tem comprimento zero. null indica ausência de valor.",
      line: 2
    }
  ],
  U09: [
    {
      kind: "erro",
      code: "int itens = 14;\nif (itens >= 1 || itens <= 10)\n{\n    Console.WriteLine(\"Aceito\");\n}\nelse\n{\n    Console.WriteLine(\"Recusado\");\n}",
      question: "Só são aceitos de 1 a 10 itens. Qual condição aplica os dois limites?",
      options: [
        "itens >= 1 && itens <= 10",
        "itens > 1 && itens < 10",
        "itens < 1 || itens > 10"
      ],
      correct: 0,
      hint: "Confira 1, 10 e 14.",
      explanation: "Com ||, 14 passa pelo primeiro teste. Com &&, os dois limites precisam ser respeitados. A igualdade inclui 1 e 10.",
      line: 2
    },
    {
      kind: "caminho",
      code: "int kits = 0;\nif (kits > 0 && 12 / kits >= 2)\n{\n    Console.WriteLine(\"Distribuir\");\n}\nelse\n{\n    Console.WriteLine(\"Aguardar\");\n}",
      question: "Qual mensagem aparece?",
      options: [
        "Distribuir",
        "Erro na divisão",
        "Aguardar"
      ],
      correct: 2,
      hint: "Confira se o lado direito de && precisa ser calculado.",
      explanation: "O primeiro teste é falso. O programa pula a divisão e segue para o else.",
      line: 2
    }
  ],
  U10: [
    {
      kind: "erro",
      code: "int pontos = 90;\nif (pontos >= 60)\n{\n    Console.WriteLine(\"Prata\");\n}\nelse if (pontos >= 90)\n{\n    Console.WriteLine(\"Ouro\");\n}\nelse\n{\n    Console.WriteLine(\"Bronze\");\n}",
      question: "Ouro começa em 90 e Prata vai de 60 a 89. Por que 90 recebe Prata?",
      options: [
        "O else executa primeiro",
        "O primeiro teste já aceita 90",
        "O segundo teste exclui 90"
      ],
      correct: 1,
      hint: "Pare na primeira condição verdadeira.",
      explanation: "90 também é maior ou igual a 60. Testar Ouro antes de Prata evita que Prata capture essa pontuação.",
      line: 2
    },
    {
      kind: "caminho",
      code: "int dias = 5;\nif (dias < 2)\n{\n    Console.WriteLine(\"Novo\");\n}\nelse if (dias < 5)\n{\n    Console.WriteLine(\"Recente\");\n}\nelse\n{\n    Console.WriteLine(\"Antigo\");\n}",
      question: "Qual mensagem aparece?",
      options: [
        "Novo",
        "Recente",
        "Antigo"
      ],
      correct: 2,
      hint: "Compare 5 com cada limite na ordem.",
      explanation: "5 não é menor que 2 nem menor que 5. O else final mostra Antigo.",
      line: 6
    }
  ],
  U10P: [
    {
      kind: "erro",
      code: "string? texto = \"abc\";\nbool ok = int.TryParse(texto, out int lote);\nif (lote == 0)\n{\n    Console.WriteLine(\"Sem lote\");\n}\nelse if (!ok)\n{\n    Console.WriteLine(\"Rever texto\");\n}\nelse\n{\n    Console.WriteLine(\"Com lote\");\n}",
      question: "Uma falha de conversão aparece como Sem lote. Qual teste deve vir primeiro com a mensagem Rever texto?",
      options: [
        "!ok",
        "lote == 0",
        "ok"
      ],
      correct: 0,
      hint: "Quando TryParse falha, lote recebe zero.",
      explanation: "Testar !ok primeiro separa a falha de leitura de um zero digitado corretamente.",
      line: 3
    },
    {
      kind: "caminho",
      code: "string? texto = \"-3\";\nbool ok = int.TryParse(texto, out int lote);\nif (!ok)\n{\n    Console.WriteLine(\"Texto inválido\");\n}\nelse if (lote < 0)\n{\n    Console.WriteLine(\"Lote negativo\");\n}\nelse\n{\n    Console.WriteLine(\"Registrar\");\n}",
      question: "Qual mensagem aparece?",
      options: [
        "Texto inválido",
        "Lote negativo",
        "Registrar"
      ],
      correct: 1,
      hint: "Separe a conversão da verificação do sinal.",
      explanation: "-3 é um inteiro. A conversão funciona, !ok é falso e o teste lote < 0 leva à mensagem Lote negativo.",
      line: 7
    }
  ]
};
