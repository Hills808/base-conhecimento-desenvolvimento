import { earlyChallenges } from './earlyChallenges';
import { lateChallenges } from './lateChallenges';

export type Challenge = {
  kind: 'valor' | 'caminho' | 'erro';
  code: string;
  question: string;
  options: string[];
  correct: number;
  hint: string;
  explanation: string;
  line: number;
};

function value(name: string, code: string, options: string[], correct: number, hint: string, explanation: string): Challenge {
  return {
    kind: 'valor', code: code + '\nConsole.WriteLine(' + name + ');',
    question: 'Qual é o valor de ' + name + ' ao chegar à última linha?',
    options, correct, hint, explanation, line: code.split('\n').length,
  };
}

const values: Record<string, Challenge> = {
  I05: value('senha', 'int senha = 17;\nint sala = 4;', ['4', '17', '21'], 1, 'Cada nome guarda seu próprio número.', 'A segunda linha cria sala. O número de senha continua sendo 17.'),
  I06: value('itens', 'int itens = 6;\nConsole.WriteLine(itens + 3);\nitens = itens + 1;', ['7', '9', '10'], 0, 'Qual linha escreve um novo valor em itens?', 'A soma exibida é 9, mas a memória ainda guarda 6. A atribuição soma 1 e guarda 7.'),
  I07: value('total', 'int caixas = 4;\nint total = caixas + 3;', ['4', '3', '7'], 2, 'Substitua caixas pelo valor que ela guarda.', 'A soma de 4 com 3 guarda 7 em total.'),
  U06: value('chegou', 'int minutos = 15;\nbool chegou = minutos >= 15;', ['false', 'true', '15'], 1, 'O sinal de igual também conta.', 'O valor é exatamente o limite. A comparação produz true.'),
  U07: value('livres', 'int livres = 2;\nif (livres > 0)\n    livres = livres - 1;', ['1', '2', '0'], 0, 'Verifique se a condição permite a retirada.', 'Há duas vagas. A retirada acontece uma vez e deixa uma vaga.'),
  U08: value('dias', 'string texto = "14";\nint.TryParse(texto, out int dias);', ['0', 'true', '14'], 2, 'Diferencie o resultado da conversão do indicador de sucesso.', 'A conversão funciona. O inteiro 14 fica em dias.'),
  U09: value('pode', 'int saldo = 3;\nbool pode = saldo > 0 && saldo >= 4;', ['true', 'false', '3'], 1, 'Com && as duas condições precisam valer.', '3 é positivo, mas menor que 4. A segunda condição é falsa.'),
  U11: value('atual', 'int[] fila = [12, 25, 37];\nint atual = fila[1];', ['12', '37', '25'], 2, 'O primeiro índice é zero.', 'O índice 1 indica o segundo elemento, que vale 25.'),
  U12: value('total', 'int[] lotes = [2, 5, 1];\nint total = 0;\nforeach (int lote in lotes)\n    total = total + lote;', ['8', '1', '7'], 0, 'Anote o total ao fim de cada volta.', 'O total passa de 0 para 2, depois para 7 e por fim para 8.'),
  U13: value('soma', 'int soma = 0;\nfor (int i = 0; i < 3; i++)\n    soma = soma + i;', ['6', '3', '2'], 1, 'O contador começa em zero e para antes de 3.', 'Somamos 0, 1 e 2. Quando i chega a 3, o laço termina.'),
  U14: value('restam', 'int restam = 8;\nwhile (restam >= 3)\n    restam = restam - 3;', ['5', '0', '2'], 2, 'Confira a condição de novo após cada retirada.', 'De 8 passamos a 5 e depois a 2. Já não há três para retirar.'),
  U15: value('quantidade', 'List<int> fila = [10, 20];\nfila.Add(30);\nfila.RemoveAt(0);\nint quantidade = fila.Count;', ['2', '3', '20'], 0, 'Conte elementos após inserir e remover.', 'A lista termina com 20 e 30. Count vale 2.'),
  M02: value('prazo', 'int Ajustar(int dias) { return dias + 2; }\nint prazo = Ajustar(5);', ['5', '7', '2'], 1, 'Siga o valor devolvido por return.', 'A função recebe 5 e devolve 7 para prazo.'),
};

export function challengesFor(id: string): Challenge[] {
  const other = earlyChallenges[id] ?? lateChallenges[id] ?? [];
  return [...(values[id] ? [values[id]] : []), ...other];
}
