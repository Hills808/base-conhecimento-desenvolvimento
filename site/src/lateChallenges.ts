import type { Challenge } from './reasoning';

export const lateChallenges: Record<string, Challenge[]> = {
  U11: [
    {
      kind: "erro",
      code: "int[] mesas = [14, 8, 21];\nConsole.WriteLine(mesas[2]);",
      question: "O painel deve chamar a segunda mesa. Qual acesso corrige a chamada?",
      options: [
        "mesas[0]",
        "mesas[1]",
        "mesas[2]"
      ],
      correct: 1,
      hint: "Numere as mesas a partir do índice zero.",
      explanation: "A segunda mesa é 8, no índice 1. O índice 2 chama a terceira, 21.",
      line: 2
    }
  ],
  U12: [
    {
      kind: "erro",
      code: "int[] caixas = [4, 2, 3];\nint total = 0;\nforeach (int lote in caixas)\n{\n    total = lote;\n}\nConsole.WriteLine(total);",
      question: "Qual linha deve substituir a atribuição dentro do laço para somar as caixas?",
      options: [
        "total = total + 1;",
        "total = lote + lote;",
        "total = total + lote;"
      ],
      correct: 2,
      hint: "O que precisa sobreviver de uma volta para a outra?",
      explanation: "A atribuição atual apaga a soma anterior. Somando cada lote ao total, ele passa por 4, 6 e 9.",
      line: 5
    },
    {
      kind: "caminho",
      code: "int[] saldos = [2, 0, 1];\nforeach (int saldo in saldos)\n{\n    Console.WriteLine(\"Conferir\");\n}\nConsole.WriteLine(\"Fechar\");",
      question: "Em que ordem aparecem os avisos?",
      options: [
        "Três Conferir e um Fechar",
        "Dois Conferir e um Fechar",
        "Conferir e Fechar a cada volta"
      ],
      correct: 0,
      hint: "O zero também ocupa uma posição.",
      explanation: "O foreach visita os três saldos. Fechar fica depois do laço e aparece uma vez.",
      line: 2
    }
  ],
  U13: [
    {
      kind: "erro",
      code: "string[] alas = [\"Sul\", \"Norte\", \"Leste\"];\nfor (int i = 1; i < alas.Length; i++)\n{\n    Console.WriteLine(alas[i]);\n}",
      question: "Qual mudança inclui todas as alas uma vez, na ordem original?",
      options: [
        "Começar em i = 0",
        "Usar i <= alas.Length",
        "Começar em i = 2"
      ],
      correct: 0,
      hint: "Qual índice guarda Sul?",
      explanation: "O início em 1 pula Sul. Começando em 0, o laço visita 0, 1 e 2.",
      line: 2
    },
    {
      kind: "caminho",
      code: "int[] lotes = [7, 4, 9, 6];\nfor (int i = 0; i < lotes.Length; i = i + 2)\n{\n    Console.WriteLine(lotes[i]);\n}",
      question: "Quais índices são visitados?",
      options: [
        "0, 1, 2 e 3",
        "0, 2 e 4",
        "0 e 2"
      ],
      correct: 2,
      hint: "Confira o teste antes de usar o índice 4.",
      explanation: "O índice avança de dois em dois. Quando chega a 4, o teste 4 < 4 falha.",
      line: 2
    }
  ],
  U14: [
    {
      kind: "erro",
      code: "int vagas = 3;\nwhile (vagas > 1)\n{\n    Console.WriteLine(\"Reservar\");\n    vagas = vagas - 1;\n}",
      question: "Qual teste permite reservar até a última vaga, sem exceder o limite?",
      options: [
        "vagas >= 0",
        "vagas > 0",
        "vagas > 2"
      ],
      correct: 1,
      hint: "Teste a condição com uma vaga e depois com zero.",
      explanation: "Com uma vaga, o teste atual já falha. Usar vagas > 0 permite a última reserva e para em zero.",
      line: 2
    },
    {
      kind: "caminho",
      code: "int carga = 6;\nwhile (carga < 6)\n{\n    Console.WriteLine(\"Carregar\");\n    carga = carga + 1;\n}\nConsole.WriteLine(\"Liberar\");",
      question: "Qual caminho o programa segue?",
      options: [
        "Carregar e depois Liberar",
        "Só Carregar",
        "Só Liberar"
      ],
      correct: 2,
      hint: "Leia o primeiro teste antes de entrar no bloco.",
      explanation: "6 < 6 é falso. O programa pula o bloco e imprime Liberar.",
      line: 2
    }
  ],
  U15: [
    {
      kind: "erro",
      code: "List<string> tarefas = [\"foto\", \"mapa\"];\ntarefas.Add(\"texto\");\ntarefas.RemoveAt(0);\nforeach (string tarefa in tarefas)\n{\n    Console.WriteLine(tarefa);\n}",
      question: "Só mapa foi concluído. Qual linha deve removê-lo?",
      options: [
        "tarefas.RemoveAt(1);",
        "tarefas.RemoveAt(2);",
        "tarefas.RemoveAt(0);"
      ],
      correct: 0,
      hint: "Escreva a lista logo após o Add.",
      explanation: "Add coloca texto no fim. Mapa continua no índice 1, enquanto o índice 0 remove foto.",
      line: 3
    },
    {
      kind: "caminho",
      code: "List<string> fila = [\"azul\", \"verde\", \"azul\"];\nfila.RemoveAt(0);\nfila.Add(\"rosa\");\nforeach (string cor in fila)\n{\n    Console.WriteLine(cor);\n}",
      question: "Em que ordem o laço visita as cores?",
      options: [
        "azul, verde, rosa",
        "verde, azul, rosa",
        "verde, rosa"
      ],
      correct: 1,
      hint: "RemoveAt retira uma única posição.",
      explanation: "Sai o primeiro azul. Verde passa para o início, o outro azul permanece e rosa entra no fim.",
      line: 4
    }
  ],
  M01: [
    {
      kind: "erro",
      code: "int guiche = 5;\nAnunciar(2);\n\nvoid Anunciar(int numero)\n{\n    Console.WriteLine(numero);\n}",
      question: "Qual chamada acompanha qualquer mudança na variável guiche?",
      options: [
        "Anunciar(5);",
        "Anunciar(2);",
        "Anunciar(guiche);"
      ],
      correct: 2,
      hint: "Veja o que está entre os parênteses da chamada.",
      explanation: "A função recebe o valor enviado. Passar guiche acompanha mudanças na variável. O número 5 só coincide hoje.",
      line: 2
    }
  ],
  M02: [
    {
      kind: "erro",
      code: "int caixas = 4;\nint unidades = Dobrar(caixas);\nConsole.WriteLine(caixas);\n\nint Dobrar(int quantidade)\n{\n    return quantidade * 2;\n}",
      question: "O painel deve mostrar o resultado devolvido. Qual linha corrige a exibição?",
      options: [
        "Console.WriteLine(unidades);",
        "Console.WriteLine(caixas);",
        "Console.WriteLine(Dobrar(unidades));"
      ],
      correct: 0,
      hint: "Onde ficou guardado o retorno da primeira chamada?",
      explanation: "Dobrar devolve 8 para unidades. O painel lê caixas, que ainda vale 4. Dobrar unidades de novo mostraria 16.",
      line: 3
    }
  ],
  M03: [
    {
      kind: "erro",
      code: "Console.WriteLine(Isento(12));\n\nbool Isento(int idade)\n{\n    return idade <= 12;\n}",
      question: "Só menores de 12 anos têm isenção. Qual retorno aplica a regra?",
      options: [
        "return idade == 12;",
        "return idade < 12;",
        "return idade <= 12;"
      ],
      correct: 1,
      hint: "Compare as idades 11 e 12.",
      explanation: "O sinal <= inclui quem já fez 12 anos. Com <, a função aceita 11 e rejeita 12.",
      line: 5
    },
    {
      kind: "caminho",
      code: "if (Cabe(9))\n{\n    Console.WriteLine(\"Caixa A\");\n}\nif (Cabe(8))\n{\n    Console.WriteLine(\"Caixa B\");\n}\n\nbool Cabe(int peso)\n{\n    return peso <= 8;\n}",
      question: "Quais blocos imprimem uma mensagem?",
      options: [
        "Só o primeiro",
        "Os dois",
        "Só o segundo"
      ],
      correct: 2,
      hint: "Avalie cada chamada com o peso que ela recebe.",
      explanation: "Cabe(9) devolve falso. Cabe(8) devolve verdadeiro porque o limite está incluído. Só aparece Caixa B.",
      line: 5
    }
  ],
  M04: [
    {
      kind: "erro",
      code: "Pacote azul = new Pacote { Peso = 3 };\nPacote verde = new Pacote { Peso = 7 };\nverde.Peso = 5;\nConsole.WriteLine(azul.Peso);\n\nclass Pacote\n{\n    public int Peso { get; set; }\n}",
      question: "O painel deve mostrar o peso atualizado do pacote verde. Qual expressão usar no WriteLine?",
      options: [
        "verde.Peso",
        "azul.Peso",
        "verde.Peso + azul.Peso"
      ],
      correct: 0,
      hint: "Siga o nome à esquerda do ponto na atualização.",
      explanation: "A atualização grava 5 em verde.Peso. A leitura de azul.Peso ainda mostra 3.",
      line: 4
    }
  ],
  M05: [
    {
      kind: "erro",
      code: "Lote[] lotes = [\n    new Lote { Pronto = true, Pecas = 2 },\n    new Lote { Pronto = false, Pecas = 6 }\n];\nforeach (Lote lote in lotes)\n{\n    if (Enviar(lote))\n    {\n        Console.WriteLine(lote.Pecas);\n    }\n}\nbool Enviar(Lote item) { return item.Pronto || item.Pecas >= 5; }\n\nclass Lote\n{\n    public bool Pronto { get; set; }\n    public int Pecas { get; set; }\n}",
      question: "Só pode sair um lote pronto com pelo menos cinco peças. Qual condição corrige o filtro?",
      options: [
        "item.Pronto || item.Pecas > 5",
        "item.Pronto && item.Pecas > 5",
        "item.Pronto && item.Pecas >= 5"
      ],
      correct: 2,
      hint: "Teste um lote pronto com exatamente cinco peças.",
      explanation: "Com || basta cumprir uma condição e os dois lotes passam. Com && e >= 5, nenhum dos dois passa e um lote pronto com cinco peças seria aceito.",
      line: 12
    },
    {
      kind: "caminho",
      code: "Sala[] salas = [\n    new Sala { Nome = \"Sol\", Livre = false },\n    new Sala { Nome = \"Lua\", Livre = true }\n];\nforeach (Sala sala in salas)\n{\n    if (sala.Livre)\n    {\n        Console.WriteLine(sala.Nome);\n    }\n}\nConsole.WriteLine(\"Fim\");\n\nclass Sala\n{\n    public string Nome { get; set; } = \"\";\n    public bool Livre { get; set; }\n}",
      question: "Qual sequência aparece no painel?",
      options: [
        "Sol, Lua, Fim",
        "Lua, Fim",
        "Lua"
      ],
      correct: 1,
      hint: "Observe onde termina o foreach.",
      explanation: "Sol falha no teste e Lua passa. Depois das duas voltas, o programa imprime Fim.",
      line: 7
    }
  ]
};
