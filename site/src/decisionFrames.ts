import type { Frame } from "./executionFrames";

/** Estados após as instruções dos exemplos originais; linhas começam em 1.
 * Textos, booleanos e coleções usam representações legíveis na memória.
 */
export function decisionFrames(id: string): Frame[] {
  switch (id) {
    case "U06":
      return [
        { line: 1, memory: { espera: 30 }, output: "", note: "Guardamos 30 minutos de espera." },
        { line: 2, memory: { espera: 30, atingiuLimite: "true" }, output: "", note: "30 >= 30 é verdadeiro: o próprio limite conta." },
        { line: 3, memory: { espera: 30, atingiuLimite: "true" }, output: "True", note: "O console mostra o booleano como True." },
      ];
    case "U08A":
      return [
        { line: 1, memory: { entrada: '"0"' }, output: "", note: "A leitura recebe o texto com um caractere: 0." },
        { line: 2, memory: { entrada: '"0"' }, output: "False", note: "O texto recebido não está vazio." },
        { line: 3, memory: { entrada: '"0"' }, output: "False\nFalse", note: "Uma linha chegou: entrada não é null." },
      ];
    case "U08":
      return [
        { line: 1, memory: { texto: '"12"' }, output: "", note: "Recebemos 12 como texto." },
        { line: 2, memory: { texto: '"12"', conseguiu: "true", minutos: 12 }, output: "", note: "A conversão consegue obter o inteiro 12." },
        { line: 3, memory: { texto: '"12"', conseguiu: "true", minutos: 12 }, output: "", note: "conseguiu é true: entramos no primeiro bloco." },
        { line: 5, memory: { texto: '"12"', conseguiu: "true", minutos: 12 }, output: "17", note: "Mostramos 12 + 5. minutos continua com 12." },
      ];
    case "U09":
      return [
        { line: 1, memory: { pessoas: 0 }, output: "", note: "Guardamos zero pessoas." },
        { line: 2, memory: { pessoas: 0 }, output: "", note: "0 > 0 é falso. O && pula a divisão, evitando dividir por zero." },
        { line: 8, memory: { pessoas: 0 }, output: "Confira o tamanho do grupo", note: "A condição falsa leva ao aviso do else." },
      ];
    case "U10":
      return [
        { line: 1, memory: { minutos: 30 }, output: "", note: "Guardamos 30 minutos." },
        { line: 2, memory: { minutos: 30 }, output: "", note: "30 < 0 é falso. Seguimos para a próxima condição." },
        { line: 6, memory: { minutos: 30 }, output: "", note: "30 >= 30 é verdadeiro. Escolhemos o aviso de atraso." },
        { line: 8, memory: { minutos: 30 }, output: "Atrasada", note: "Mostramos Atrasada e pulamos o último else." },
      ];
    case "U10P":
      return [
        { line: 1, memory: { texto: '"0"' }, output: "", note: "Recebemos o texto 0." },
        { line: 2, memory: { texto: '"0"', converteu: "true", vagas: 0 }, output: "", note: "Zero é um inteiro válido: a conversão dá certo." },
        { line: 3, memory: { texto: '"0"', converteu: "true", vagas: 0 }, output: "", note: "!true é false. Pulamos o aviso de conversão." },
        { line: 7, memory: { texto: '"0"', converteu: "true", vagas: 0 }, output: "", note: "0 < 0 é falso: a quantidade não é negativa." },
        { line: 11, memory: { texto: '"0"', converteu: "true", vagas: 0 }, output: "", note: "0 == 0 é verdadeiro. Entramos neste bloco." },
        { line: 13, memory: { texto: '"0"', converteu: "true", vagas: 0 }, output: "Sala lotada", note: "Sem vagas, mostramos Sala lotada." },
      ];
    case "U11":
      return [
        { line: 1, memory: { senhas: "[24, 51, 37]" }, output: "", note: "Criamos três posições, com índices 0, 1 e 2." },
        { line: 2, memory: { senhas: "[24, 51, 37]", indice: 1 }, output: "", note: "O índice 1 escolhe a segunda posição." },
        { line: 3, memory: { senhas: "[24, 51, 37]", indice: 1 }, output: "51", note: "Mostramos o valor 51, guardado no índice 1." },
        { line: 4, memory: { senhas: "[24, 51, 37]", indice: 1 }, output: "51\n3", note: "Length informa as três posições do array." },
      ];
    case "U12":
      return [
        { line: 1, memory: { minutos: "[4, 1, 3]" }, output: "", note: "Criamos o array com três tempos de espera." },
        { line: 2, memory: { minutos: "[4, 1, 3]", total: 0 }, output: "", note: "O acumulador começa em zero." },
        { line: 3, memory: { minutos: "[4, 1, 3]", total: 0, espera: 4 }, output: "", note: "A primeira volta recebe o valor 4." },
        { line: 5, memory: { minutos: "[4, 1, 3]", total: 4, espera: 4 }, output: "", note: "Somamos 0 + 4 e guardamos 4 no total." },
        { line: 3, memory: { minutos: "[4, 1, 3]", total: 4, espera: 1 }, output: "", note: "A segunda volta recebe o valor 1." },
        { line: 5, memory: { minutos: "[4, 1, 3]", total: 5, espera: 1 }, output: "", note: "Somamos 4 + 1. O total passa a 5." },
        { line: 3, memory: { minutos: "[4, 1, 3]", total: 5, espera: 3 }, output: "", note: "A terceira volta recebe o valor 3." },
        { line: 5, memory: { minutos: "[4, 1, 3]", total: 8, espera: 3 }, output: "", note: "Somamos 5 + 3. O total passa a 8." },
        { line: 3, memory: { minutos: "[4, 1, 3]", total: 8 }, output: "", note: "Não há próximo item. O foreach termina." },
        { line: 7, memory: { minutos: "[4, 1, 3]", total: 8 }, output: "8", note: "Fora da repetição, mostramos o total uma única vez." },
      ];
    case "U13":
      return [
        { line: 1, memory: { esperas: "[2, 7, 1]" }, output: "", note: "O array tem três posições válidas: 0, 1 e 2." },
        { line: 2, memory: { esperas: "[2, 7, 1]", i: 0 }, output: "", note: "Iniciamos i em 0. 0 < 3 permite a primeira volta." },
        { line: 4, memory: { esperas: "[2, 7, 1]", i: 0 }, output: "", note: "esperas[0] vale 2. 2 >= 5 é falso." },
        { line: 2, memory: { esperas: "[2, 7, 1]", i: 1 }, output: "", note: "i++ leva i a 1. 1 < 3 permite outra volta." },
        { line: 4, memory: { esperas: "[2, 7, 1]", i: 1 }, output: "", note: "esperas[1] vale 7. 7 >= 5 é verdadeiro." },
        { line: 6, memory: { esperas: "[2, 7, 1]", i: 1 }, output: "1", note: "Mostramos o índice 1, onde está a espera de 7." },
        { line: 2, memory: { esperas: "[2, 7, 1]", i: 2 }, output: "1", note: "i++ leva i a 2. 2 < 3 permite a última volta." },
        { line: 4, memory: { esperas: "[2, 7, 1]", i: 2 }, output: "1", note: "esperas[2] vale 1. 1 >= 5 é falso." },
        { line: 2, memory: { esperas: "[2, 7, 1]", i: 3 }, output: "1", note: "i++ leva i a 3. 3 < 3 é falso; não acessamos a posição 3." },
      ];
    case "U15":
      return [
        { line: 1, memory: { fila: '["cópia", "rede"]' }, output: "", note: "A lista começa com dois textos em ordem." },
        { line: 2, memory: { fila: '["cópia", "rede", "acesso"]' }, output: "", note: "Add acrescenta acesso ao fim: agora são três itens." },
        { line: 3, memory: { fila: '["impressão", "rede", "acesso"]' }, output: "", note: "A correção troca o primeiro texto, mantendo três itens." },
        { line: 4, memory: { fila: '["impressão", "acesso"]' }, output: "", note: "RemoveAt(1) retira rede. acesso passa ao índice 1." },
        { line: 5, memory: { fila: '["impressão", "acesso"]' }, output: "2", note: "Count informa os dois itens que restaram." },
        { line: 6, memory: { fila: '["impressão", "acesso"]', categoria: '"impressão"' }, output: "2", note: "A primeira volta recebe impressão." },
        { line: 8, memory: { fila: '["impressão", "acesso"]', categoria: '"impressão"' }, output: "2\nimpressão", note: "Acrescentamos impressão à saída." },
        { line: 6, memory: { fila: '["impressão", "acesso"]', categoria: '"acesso"' }, output: "2\nimpressão", note: "A segunda volta recebe acesso." },
        { line: 8, memory: { fila: '["impressão", "acesso"]', categoria: '"acesso"' }, output: "2\nimpressão\nacesso", note: "Acrescentamos acesso à saída." },
        { line: 6, memory: { fila: '["impressão", "acesso"]' }, output: "2\nimpressão\nacesso", note: "Não há próximo item. A repetição termina." },
      ];
    default:
      return [];
  }
}
