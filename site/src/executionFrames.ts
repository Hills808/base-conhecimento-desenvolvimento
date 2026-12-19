import { decisionFrames } from './decisionFrames';
import { functionFrames } from './functionFrames';

export type Frame = { line: number; memory: Record<string, string | number>; output: string; note: string };

const messages: Record<string, [string, string][]> = {
  I01: [['Bem-vindo', 'A pessoa vê a mensagem. As aspas ficam no código.']],
  I02: [['Olá, Ana', 'A vírgula e o espaço estão dentro das aspas e aparecem na tela.']],
  I03: [['Abrir atendimento', 'O primeiro aviso ocupa uma linha.'], ['Confirmar pedido', 'O segundo aviso aparece abaixo do primeiro.']],
  I04: [['5', 'Sem aspas, somamos dois números.'], ['3 + 2', 'Entre aspas, a expressão aparece como texto.'], ['32', 'Agora juntamos dois textos, o 3 e o 2.']],
  I07: [['Meu primeiro programa', 'A primeira linha mostra a frase.'], ['8', 'O computador soma 6 e 2 antes de mostrar o resultado.']],
};

export function executionFrames(id: string, alternate = false): readonly Frame[] {
  const rows = Object.hasOwn(messages, id) ? messages[id] : [];
  let frames: Frame[] = rows.map(([, note], index) => ({
    line: index + 1, memory: {}, output: rows.slice(0, index + 1).map(row => row[0]).join('\n'), note,
  }));
  if (id === 'I05') {
    frames = [
      { line: 1, memory: { pedidos: 3 }, output: '', note: 'Guardamos 3 com o nome pedidos.' },
      { line: 2, memory: { pedidos: 3 }, output: '3', note: 'Sem aspas, usamos o valor guardado.' },
      { line: 3, memory: { pedidos: 3 }, output: '3\npedidos', note: 'As aspas fazem aparecer a palavra pedidos.' },
    ];
  }
  if (id.startsWith('U')) frames = decisionFrames(id);
  if (id.startsWith('M')) frames = functionFrames(id);

  if (id === 'I06') {
    frames = [
      { line: 1, memory: { pedidos: 3 }, output: '', note: 'Guardamos 3 em pedidos.' },
      { line: 2, memory: { pedidos: 3 }, output: '5', note: 'A soma mostra 5. pedidos continua com 3.' },
      { line: 3, memory: { pedidos: 3 }, output: '5\n3', note: 'Mostramos o 3 que está guardado.' },
      { line: 4, memory: { pedidos: 5 }, output: '5\n3', note: 'Somamos 3 + 2 e guardamos 5 em pedidos.' },
      { line: 5, memory: { pedidos: 5 }, output: '5\n3\n5', note: 'Agora mostramos o 5 que ficou guardado.' },
    ];
  } else if (id === 'U07') {
    const vagas = alternate ? 0 : 2;
    const message = alternate ? 'Lista de espera' : 'Reserva disponível';
    frames = [
      { line: 1, memory: { vagas }, output: '', note: `Guardamos ${vagas} em vagas.` },
      { line: 2, memory: { vagas }, output: '', note: alternate ? '0 > 0 é falso. Seguimos para o senão.' : '2 > 0 é verdadeiro. Entramos no primeiro bloco.' },
      { line: alternate ? 8 : 4, memory: { vagas }, output: message, note: alternate ? 'Sem vagas, mostramos Lista de espera.' : 'Com vagas, mostramos Reserva disponível.' },
      { line: 10, memory: { vagas }, output: `${message}\nConsulta encerrada`, note: 'Depois da escolha, mostramos Consulta encerrada.' },
    ];
  } else if (id === 'U14') {
    frames = [
      { line: 1, memory: { naFila: 5 }, output: '', note: 'Começamos com 5 pessoas na fila.' },
      { line: 2, memory: { naFila: 5, viagens: 0 }, output: '', note: 'Ainda não houve viagem: guardamos 0.' },
      { line: 3, memory: { naFila: 5, viagens: 0 }, output: '', note: '5 >= 2 é verdadeiro. Começa a primeira volta.' },
      { line: 5, memory: { naFila: 3, viagens: 0 }, output: '', note: 'Duas pessoas saem. Restam 3 na fila.' },
      { line: 6, memory: { naFila: 3, viagens: 1 }, output: '', note: 'Somamos uma viagem. Agora temos 1.' },
      { line: 3, memory: { naFila: 3, viagens: 1 }, output: '', note: '3 >= 2 é verdadeiro. Começa a segunda volta.' },
      { line: 5, memory: { naFila: 1, viagens: 1 }, output: '', note: 'Mais duas pessoas saem. Resta 1 na fila.' },
      { line: 6, memory: { naFila: 1, viagens: 2 }, output: '', note: 'Somamos outra viagem. Agora temos 2.' },
      { line: 3, memory: { naFila: 1, viagens: 2 }, output: '', note: '1 >= 2 é falso. As voltas terminam.' },
      { line: 8, memory: { naFila: 1, viagens: 2 }, output: '2', note: 'Mostramos as 2 viagens realizadas.' },
      { line: 9, memory: { naFila: 1, viagens: 2 }, output: '2\n1', note: 'Mostramos também a pessoa que ficou na fila.' },
    ];
  }

  // Nenhum passo pode mudar outro, nem ser alterado por quem o exibe.
  for (const frame of frames) {
    Object.freeze(frame.memory);
    Object.freeze(frame);
  }
  return Object.freeze(frames);
}
