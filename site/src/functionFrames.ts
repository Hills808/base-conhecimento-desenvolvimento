import type { Frame } from "./executionFrames";

/** Estado após cada passo executado, com linhas do exemplo original. */
export function functionFrames(id: string): Frame[] {
  switch (id) {
    case 'M01':
      return [
        { line: 4, memory: { senha: 12 }, output: '', note: 'A chamada da linha 1 entrega 12 ao parâmetro senha.' },
        { line: 6, memory: { senha: 12 }, output: 'Senha 12', note: 'A função mostra a primeira senha.' },
        { line: 1, memory: {}, output: 'Senha 12', note: 'A chamada terminou. O parâmetro sai de escopo.' },
        { line: 4, memory: { senha: 15 }, output: 'Senha 12', note: 'A chamada da linha 2 entrega 15 a um novo parâmetro senha.' },
        { line: 6, memory: { senha: 15 }, output: 'Senha 12\nSenha 15', note: 'A segunda mensagem é acrescentada à saída.' },
        { line: 2, memory: {}, output: 'Senha 12\nSenha 15', note: 'A segunda chamada terminou. A definição não executa outra chamada.' },
      ];
    case 'M02':
      return [
        { line: 4, memory: { espera: 10 }, output: '', note: 'ComCaminho recebe 10. A atribuição a total ainda aguarda.' },
        { line: 6, memory: {}, output: '', note: 'return calcula 15 e encerra a função, sem imprimir.' },
        { line: 1, memory: { total: 15 }, output: '', note: 'O retorno 15 fica guardado em total.' },
        { line: 2, memory: { total: 15 }, output: '15', note: 'WriteLine mostra o valor de total.' },
      ];
    case 'M03':
      return [
        { line: 7, memory: { minutos: 30 }, output: '', note: 'O if chama Atrasou com 30.' },
        { line: 9, memory: {}, output: '', note: '30 >= 30 resulta em true. A função devolve essa resposta.' },
        { line: 1, memory: {}, output: '', note: 'O if recebe true e entra no bloco.' },
        { line: 3, memory: {}, output: 'Revisar', note: 'O bloco acrescenta Revisar à saída.' },
        { line: 7, memory: { minutos: 29 }, output: 'Revisar', note: 'A chamada da linha 5 recebe 29 em minutos.' },
        { line: 9, memory: {}, output: 'Revisar', note: '29 >= 30 resulta em false. O parâmetro sai de escopo.' },
        { line: 5, memory: {}, output: 'Revisar\nFalse', note: 'WriteLine mostra o retorno como False.' },
      ];
    case 'M04': {
      const primeiro = '{ Id: 101, Aberto: true }';
      const segundo = '{ Id: 102, Aberto: false }';
      return [
        { line: 1, memory: { primeiro }, output: '', note: 'Criamos a primeira ficha: 101, aberta.' },
        { line: 2, memory: { primeiro, segundo }, output: '', note: 'Criamos outra ficha: 102, fechada.' },
        { line: 3, memory: { primeiro, segundo }, output: '102', note: 'Consultamos o Id da segunda ficha.' },
        { line: 4, memory: { primeiro, segundo }, output: '102\nTrue', note: 'Consultamos Aberto da primeira ficha. O console mostra True.' },
      ];
    }
    case 'M05': {
      const aberto = '{ Id: 101, Aberto: true, Minutos: 30 }';
      const fechado = '{ Id: 102, Aberto: false, Minutos: 40 }';
      const fila = `[${aberto}, ${fechado}]`;
      return [
        { line: 4, memory: { fila }, output: '', note: 'A criação do array terminou. As duas fichas estão na fila.' },
        { line: 5, memory: { fila, item: aberto }, output: '', note: 'A primeira volta seleciona a ficha 101.' },
        { line: 12, memory: { fila, item: aberto, pedido: aberto }, output: '', note: 'Incluir recebe a mesma ficha por meio de pedido.' },
        { line: 14, memory: { fila, item: aberto }, output: '', note: 'true && 30 >= 30 resulta em true. A função termina.' },
        { line: 7, memory: { fila, item: aberto }, output: '', note: 'O if recebe true e permite a impressão.' },
        { line: 9, memory: { fila, item: aberto }, output: '101', note: 'O Id 101 é acrescentado à saída.' },
        { line: 5, memory: { fila, item: fechado }, output: '101', note: 'A segunda volta seleciona a ficha 102.' },
        { line: 12, memory: { fila, item: fechado, pedido: fechado }, output: '101', note: 'Incluir recebe agora a ficha fechada.' },
        { line: 14, memory: { fila, item: fechado }, output: '101', note: 'Aberto é false: && pula o teste dos minutos e devolve false.' },
        { line: 7, memory: { fila, item: fechado }, output: '101', note: 'O if recebe false e pula a impressão.' },
        { line: 5, memory: { fila }, output: '101', note: 'Não há outra ficha. O laço termina e a fila permanece intacta.' },
      ];
    }
    default:
      return [];
  }
}
