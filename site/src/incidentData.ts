import { billingCases, billingStarter } from './billingChallenge';

// Chamado #1042 — Clientes receberam cobranças por títulos já pagos.
export const incidentStarter: string = billingStarter.replace('dias >= 30', 'dias > 30');

export const incidentCases: { input: string; output: string; hint: string }[] = [
  {
    input: '702 pago 45\n',
    output: '200 []',
    hint: 'O título #702 já foi pago. Por que os 45 dias bastaram para incluí-lo na fila?',
  },
  {
    input: '703 aberto 30\n',
    output: '200 []',
    hint: 'O título #703 está aberto, mas só amanhã terá mais de 30 dias de atraso.',
  },
  {
    input: '701 aberto 31\n',
    output: '200 [701]',
    hint: 'O título #701 cumpre os dois critérios. Confira se a correção preserva essa cobrança.',
  },
  { ...billingCases[3] },
];

export const hypotheses: string[] = [
  'A regra inclui títulos com exatamente 30 dias de atraso.',
  'A regra aceita qualquer um dos dois critérios, então o atraso sozinho inclui até títulos pagos.',
  'O programa lê a situação do título anterior ao processar a próxima linha.',
];

export const incidentHint: string =
  'Para o título #702, avalie cada lado da condição separadamente. Se apenas um lado for verdadeiro, o título deve entrar na fila?';
