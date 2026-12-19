import type { Challenge } from './reasoning';

// In each pair, the hints follow the two incorrect options in display order.
const errorHints: Record<string, [string, string]> = {
  I01: ['WriteLine já mostra a frase. Confira o conteúdo entre as aspas.', 'A primeira palavra coincide com a placa pedida. Compare a seguinte.'],
  I02: ['Leia a placa sem o espaço. As duas partes ainda ficariam separadas?', 'Qual letra identifica a sala no aviso pedido?'],
  I03: ['Repetir uma instrução acrescenta um aviso. Quantos avisos o roteiro pede?', 'Ao apagar uma linha, qual etapa do roteiro deixa de aparecer?'],
  I04: ['Dentro das aspas, até o sinal de soma vira texto.', 'Colocar algarismos lado a lado produz o mesmo que juntar duas pilhas de fichas?'],
  I05: ['Imagine mudar o estoque para 8. O número fixo acompanharia a mudança?', 'O texto entre aspas permanece igual quando a quantidade muda.'],
  I06: ['Essa linha descarta o estoque anterior. Como incluí-lo na conta?', 'Separe a quantidade inicial da quantidade que acabou de chegar.'],
  I07: ['Mudar a ordem altera a posição da mensagem. O que faria a conta ser calculada?', 'Mesmo sem espaços, veja quais símbolos ainda cercam a expressão.'],
  U06: ['Experimente uma caixa de 13 kg. Seu teste a considera pesada?', 'Teste também um peso acima do limite. A igualdade cobre esse caso?'],
  U07: ['Com saldo zero, há crédito para usar?', 'Confira o sinal de um saldo que representa dívida.'],
  U08: ['Experimente um texto válido. Ele também receberia o aviso?', 'Ao tirar o segundo bloco, o que acontece com o caso de falha?'],
  U08A: ['Um espaço ocupa uma posição no texto. Quantas posições queremos?', 'Conte as letras da palavra null entre aspas.'],
  U09: ['Teste os extremos 1 e 10. Os dois precisam passar.', 'Faça o teste com 11. A condição deveria aceitar esse valor?'],
  U10: ['Leia a cadeia de cima para baixo. Em que caso o else é alcançado?', 'Siga o valor 90 desde a primeira condição. Ele chega ao segundo teste?'],
  U10P: ['Compare uma conversão inválida com o texto 0. Ambos podem deixar zero em lote.', 'Quando a conversão funciona, qual valor fica em ok?'],
  U11: ['O índice zero corresponde a qual posição?', 'Numere as três mesas a partir de zero e localize a segunda.'],
  U12: ['Somar um por volta conta os lotes. E se cada lote tiver várias caixas?', 'Essa expressão dobra o lote atual. Onde ficou a soma das voltas anteriores?'],
  U13: ['O índice igual ao tamanho já está fora do vetor.', 'Quais posições ficam para trás se o contador começa em 2?'],
  U14: ['Com zero vagas, o teste ainda permitiria outra reserva?', 'Experimente começar com uma só vaga. O laço conseguiria usá-la?'],
  U15: ['Confira o nome da tarefa no terceiro lugar antes de remover.', 'O índice 0 indica o primeiro item. Leia o nome dele.'],
  M01: ['Se o guichê mudar para 4, essa chamada continuaria enviando 5.', 'O número fixo acompanha uma troca de guichê?'],
  M02: ['Compare o valor de entrada com o resultado que a função devolveu.', 'Confira se unidades já contém o resultado antes de chamar a função de novo.'],
  M03: ['Pense em uma criança de 11 anos. O teste inclui essa idade?', 'A pessoa que acabou de completar 12 ainda é menor de 12?'],
  M04: ['Verifique a cor do pacote que recebeu a atualização.', 'A tarefa pede um único peso. Qual pacote deve ficar de fora?'],
  M05: ['Teste um lote pronto com apenas duas peças. O operador permite que ele passe?', 'O sinal > exclui o próprio limite. A regra permite enviar cinco peças?'],
};

export function errorHint(id: string, task: Challenge, answer: number) {
  return errorHints[id]?.[answer < task.correct ? answer : answer - 1] ?? task.hint;
}
