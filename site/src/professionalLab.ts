import { operation, resultFor, version } from './deskProgress';
import { isRecord, readStored, validDate, writeStored } from './studyStorage';

export const professionalKey = 'curva-aberta-simulador-v1';
export const professionalEvent = 'curva-aberta-simulador-change';

type Question = {
  prompt: string;
  options: string[];
  feedback: string[];
  correct: number;
};

type Trial = { title: string; path: string; insight: string };
export type Assignment = {
  id: 'acesso' | 'alertas';
  sender: 'lu' | 'isa';
  name: string;
  brief: string;
  objective: string;
  contract: Question;
  trials: Trial[];
  decision: Question;
  proofPrompt: string;
  proof: string;
  proofHint: string;
  nextPrompt: string;
};

export const assignments: Assignment[] = [
  {
    id: 'acesso', name: 'Fila de acesso', sender: 'lu',
    brief: 'Quero uma tela só para os pedidos de acesso em aberto. A API já consegue separar essa fila? Como a tela deve reagir se a busca vier vazia ou der erro?',
    objective: 'Verificar se a API separa os pedidos de acesso em aberto e distinguir uma busca vazia de um erro de entrada.',
    contract: {
      prompt: 'Que filtros você usaria para montar a fila da Lu?',
      options: ['Só categoria. Todo pedido de acesso está aberto.', 'Status e categoria, com as duas condições juntas.', 'Só status. Basta saber que o pedido está aberto.'],
      feedback: [
        'Se alguém fechar um pedido de acesso amanhã, ele ainda terá a mesma categoria. Que outro campo mostra se está aberto?',
        'A combinação exige que o chamado esteja aberto e seja de acesso.',
        'Um chamado de rede também pode estar aberto. Qual filtro o deixaria de fora?',
      ],
      correct: 1,
    },
    trials: [
      { title: 'Liste todos os chamados abertos. Deixe a categoria em “Todas”.',
        path: '/chamados?status=aberto', insight: 'Esta é a referência. Veja se há mais de uma categoria entre os abertos.' },
      { title: 'Mantenha “aberto” e peça só a categoria “acesso”.',
        path: '/chamados?status=aberto&categoria=acesso', insight: 'Veja qual número de chamado sobrou. Compare a categoria dele com a dos outros abertos.' },
      { title: 'Agora busque os pedidos de acesso fechados.',
        path: '/chamados?status=fechado&categoria=acesso', insight: 'HTTP 200 indica que a busca funcionou. Os colchetes vazios significam que nenhum registro correspondeu aos filtros.' },
      { title: 'Mantenha “fechado” e use “acessos” no plural. O erro é de propósito.',
        path: '/chamados?status=fechado&categoria=acessos', insight: 'A grafia mudou. Compare o código HTTP e a mensagem de erro com a lista vazia.' },
    ],
    decision: {
      prompt: 'O que a Lu pode implementar com esta versão?',
      options: [
        'Exibir “fila vazia” sempre que não vier nenhum chamado, inclusive com HTTP 400.',
        'Retirar o filtro de status, pois a categoria já garante que o chamado está aberto.',
        'Combinar os filtros, mostrar a fila vazia com HTTP 200 e [] e orientar a correção com HTTP 400.',
      ],
      feedback: [
        'O último pedido foi recusado. A API não informou quantos chamados há. Que mensagem permitiria corrigir a busca?',
        'O contrato permite chamados de acesso fechados, mesmo que não existam nesta amostra. Preserve a condição de aberto.',
        'A tela pode separar duas situações diferentes. Uma busca válida pode não encontrar itens. Uma busca recusada precisa de correção.',
      ],
      correct: 2,
    },
    proofPrompt: 'Qual é o número do único chamado de acesso aberto?',
    proof: '102',
    proofHint: 'Veja o segundo teste. O número precisa aparecer tanto na lista de abertos quanto na lista filtrada por acesso.',
    nextPrompt: 'Que outro caso você testaria antes de liberar a tela? Diga qual resultado espera.',
  },
  {
    id: 'alertas', name: 'Alertas de rede', sender: 'isa',
    brief: 'Vamos avisar o plantão quando houver um chamado de rede aberto com prioridade alta. Um colega disse que o filtro funcionou nos fechados. Posso ligar os alertas?',
    objective: 'Investigar se a rota permite restringir os alertas de rede aos chamados abertos de prioridade alta.',
    contract: {
      prompt: 'O que o contrato garante sobre prioridade?',
      options: [
        'Ela pode ser enviada como filtro porque aparece na resposta.',
        'Só chamados fechados podem ter prioridade alta.',
        'Ela vem na resposta. A lista de filtros documentados inclui apenas status e categoria.',
      ],
      feedback: [
        'Compare as duas listas do contrato. Em qual delas aparece prioridade? Receber um campo e poder filtrar por ele são capacidades diferentes.',
        'Os valores do campo status não impõem essa regra. Procure quais parâmetros a rota recebe.',
        'Você identificou a lacuna. Agora vale testar se o comportamento observado confirma a limitação.',
      ],
      correct: 2,
    },
    trials: [
      { title: 'Reproduza a investigação do colega. Liste os chamados de rede fechados, sem indicar prioridade.',
        path: '/chamados?status=fechado&categoria=rede', insight: 'Há algum item de prioridade normal que serviria de comparação?' },
      { title: 'Repita a mesma busca de fechados de rede pedindo prioridade alta.',
        path: '/chamados?status=fechado&categoria=rede&prioridade=alta', insight: 'Se todos já tinham prioridade alta, a mesma lista seria possível até sem aplicar o filtro.' },
      { title: 'Procure uma amostra com prioridades diferentes. Consulte os abertos de rede sem indicar prioridade.',
        path: '/chamados?status=aberto&categoria=rede', insight: 'Se a hipótese do colega estiver certa, qual chamado deve sumir quando pedirmos prioridade alta?' },
      { title: 'Peça somente os abertos de rede com prioridade alta.',
        path: '/chamados?status=aberto&categoria=rede&prioridade=alta', insight: 'Confira a prioridade de cada item. Um pedido aceito pode incluir um parâmetro que a rota ignora.' },
    ],
    decision: {
      prompt: 'Qual orientação você daria à Isa?',
      options: [
        'Adiar os alertas automáticos. A consulta de prioridade alta ainda devolveu um chamado normal.',
        'Ativar agora. O teste dos fechados devolveu apenas prioridade alta.',
        'Ativar agora. Todos os pedidos receberam HTTP 200.',
      ],
      feedback: [
        'Há um contraexemplo na fila de abertos. Um alerta para esse chamado seria um alarme falso.',
        'Os fechados já eram todos de prioridade alta. Use também a amostra em que há dois níveis de prioridade.',
        'O código confirma que a consulta foi aceita. Confira se todos os itens do último teste atendem à prioridade pedida.',
      ],
      correct: 0,
    },
    proofPrompt: 'Qual número de chamado provocaria um alarme falso na última consulta?',
    proof: '101',
    proofHint: 'No último teste, procure um chamado que voltou com prioridade normal apesar de pedirmos alta.',
    nextPrompt: 'O que precisa ser combinado com quem mantém a API? Inclua um teste que demonstraria a correção.',
  },
];

export type ProfessionalAttempt = {
  step: 0 | 1 | 2 | 3;
  contract: number | null;
  tests: string[];
  decision: number | null;
  proof: string;
  conclusion: string;
  next: string;
  evidenceChoice?: number | null;
  completedAt?: string;
};
export type Professional = { last?: string; records: Record<string, ProfessionalAttempt> };

export const beginAttempt = (): ProfessionalAttempt => ({
  step: 0, contract: null, tests: [], decision: null, proof: '', conclusion: '', next: '', evidenceChoice: null,
});

export function reportEvidence(a: Assignment) {
  return a.id === 'acesso'
    ? { prompt: 'Compare a terceira e a quarta consulta. O que elas comprovam?', options: [
        'Ambas comprovam que a fila está vazia.',
        'HTTP 200 com [] é uma busca válida sem registros; HTTP 400 indica pedido inválido.',
        'HTTP 400 comprova que não há chamados.' ], correct: 1 }
    : { prompt: 'Compare a terceira e a quarta consulta. O que elas comprovam?', options: [
        'HTTP 200 garante que o filtro de prioridade funcionou.',
        'O chamado normal desapareceu quando pedimos alta.',
        'O chamado normal continuou nas duas respostas; a prioridade não restringiu a lista.' ], correct: 2 };
}

// Only these synthetic controls can enter the stored study record. The same contract,
// fixtures and request semantics drive the beginner workshop and the API desk.
export const statusValues = operation.parameters.find(p => p.name === 'status')!.schema.enum;
export const categoryValues = [...operation.parameters.find(p => p.name === 'categoria')!.schema.enum, 'acessos'];
export const priorityValues = ['alta', 'normal'];

export function requestPath(status: string, category: string, priority = '') {
  const q = new URLSearchParams();
  if (status) q.set('status', status);
  if (category) q.set('categoria', category);
  if (priority) q.set('prioridade', priority);
  return '/chamados' + (q.size ? '?' + q : '');
}

const legalPaths = new Set(['', ...statusValues].flatMap(s =>
  ['', ...categoryValues].flatMap(c => ['', ...priorityValues].map(p => requestPath(s, c, p)))));

function allowed(a: Assignment, path: string) {
  return legalPaths.has(path) && (a.id === 'alertas' || !path.includes('prioridade='));
}

export function rememberTrial(a: Assignment, attempt: ProfessionalAttempt, path: string) {
  if (!allowed(a, path) || attempt.contract !== a.contract.correct || attempt.completedAt) return attempt;
  return { ...attempt, tests: [path, ...attempt.tests.filter(p => p !== path)] };
}

export function analysisHint(a: Assignment, attempt: ProfessionalAttempt) {
  if (attempt.decision === null) return 'Escolha uma recomendação para a equipe.';
  if (attempt.decision !== a.decision.correct) return a.decision.feedback[attempt.decision] || 'Revise sua recomendação.';
  if (attempt.proof.trim().replace(/^#/, '') !== a.proof) return a.proofHint;
  return '';
}

export function reportHint(a: Assignment, attempt: ProfessionalAttempt) {
  const legacyDelivery = attempt.evidenceChoice === undefined && validDate(attempt.completedAt);
  if (!legacyDelivery && attempt.evidenceChoice !== reportEvidence(a).correct)
    return 'Compare as duas respostas e confira o que elas demonstram.';
  const explanation = attempt.conclusion.trim();
  if (!explanation) return 'Conte o que a equipe pode fazer com a API.';
  const ids = explanation.match(/\d+/g);
  if (!ids?.includes(a.proof)) return 'Cite o chamado #' + a.proof + ' para a equipe conseguir conferir sua conclusão.';
  const words = (text: string) => text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const summary = words(explanation), next = words(attempt.next);
  if (summary.length < 2) return 'Explique com palavras o que o chamado demonstra.';
  if (next.length < 2) return 'Proponha uma verificação concreta para a equipe.';
  if (summary.join(' ') === next.join(' ')) return 'Separe o que você já observou do teste que ainda falta fazer.';
  return '';
}

export function availableStep(a: Assignment, attempt: ProfessionalAttempt): ProfessionalAttempt['step'] {
  if (attempt.contract !== a.contract.correct) return 0;
  if (a.trials.some(t => !attempt.tests.includes(t.path))) return 1;
  return analysisHint(a, attempt) ? 2 : 3;
}

export function canComplete(a: Assignment, attempt: ProfessionalAttempt) {
  return availableStep(a, attempt) === 3 && !reportHint(a, attempt);
}

function validAttempt(a: Assignment, value: unknown): value is ProfessionalAttempt {
  if (!isRecord(value)) return false;
  const choice = (n: unknown, q: Question) => n === null || (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < q.options.length);
  if (!choice(value.contract, a.contract) || !choice(value.decision, a.decision)
    || !Array.isArray(value.tests) || value.tests.length > legalPaths.size
    || value.tests.some(p => !allowed(a, p)) || new Set(value.tests).size !== value.tests.length
    || ![0, 1, 2, 3].includes(value.step)
    || typeof value.proof !== 'string' || value.proof.length > 12
    || typeof value.conclusion !== 'string' || value.conclusion.length > 1400
    || typeof value.next !== 'string' || value.next.length > 700
    || (value.evidenceChoice !== undefined && !choice(value.evidenceChoice, { ...reportEvidence(a), feedback: [] }))
    || Object.keys(value).some(k => !['step', 'contract', 'tests', 'decision', 'proof', 'conclusion', 'next', 'completedAt', 'evidenceChoice'].includes(k))) return false;
  const attempt = value as ProfessionalAttempt;
  return attempt.step <= availableStep(a, attempt) &&
    (!Object.hasOwn(value, 'completedAt') || (value.step === 3 && validDate(value.completedAt) && canComplete(a, attempt)));
}

export function parseProfessional(raw: unknown, strict = false): Professional {
  const parsed: Professional = { records: {} };
  function invalid() {
    if (strict) throw new Error('A cópia do simulador profissional contém uma investigação inválida.');
  }
  if (!isRecord(raw) || !isRecord(raw.records)) { invalid(); return parsed; }
  if (Object.keys(raw).some(key => !['last', 'records'].includes(key))) invalid();
  for (const [id, entry] of Object.entries(raw.records)) {
    const a = assignments.find(item => item.id === id);
    if (a && validAttempt(a, entry)) parsed.records[id] = entry;
    else invalid();
  }
  if (Object.hasOwn(raw, 'last')) {
    if (typeof raw.last === 'string' && Object.hasOwn(parsed.records, raw.last)) parsed.last = raw.last;
    else invalid();
  }
  return parsed;
}

export const readProfessional = () => parseProfessional(readStored(professionalKey));
export const saveProfessional = (value: Professional) => writeStored(professionalKey, parseProfessional(value, true), professionalEvent);

export function mergeProfessional(current: unknown, incoming: unknown, preferIncoming: boolean): Professional {
  const old = parseProfessional(preferIncoming ? current : incoming);
  const preferred = parseProfessional(preferIncoming ? incoming : current);
  const records = { ...old.records, ...preferred.records };
  // Keep a complete report as a single coherent attempt, even when the
  // preferred copy only contains a draft. Never mix two sets of answers.
  for (const { id } of assignments) {
    if (old.records[id]?.completedAt && !preferred.records[id]?.completedAt) records[id] = old.records[id];
  }
  return { ...old, ...preferred, records };
}

// Preserve free text as quoted code, including lines that look like Markdown or HTML.
const quoted = (text: string) => text.trim().replace(/\r\n?/g, '\n').split('\n').map(line => '    ' + line).join('\n');

export function professionalReport(a: Assignment, attempt: ProfessionalAttempt) {
  if (!attempt.completedAt || !validAttempt(a, attempt)) throw new Error('Conclua a investigação antes de baixar o relatório.');
  const evidence = a.trials.flatMap(({ path }, index) => {
    const run = resultFor(path);
    return ['### Teste ' + (index + 1), '', '    GET ' + path, '    HTTP ' + run.status, '', quoted(JSON.stringify(run.body, null, 2)), ''];
  });
  return [
    '# Spike de API · ' + a.name, '', 'Registrada em ' + new Date(attempt.completedAt).toISOString(), '',
    '## Pergunta da equipe', '', a.brief, '', '## Recomendação', '', a.decision.options[a.decision.correct], '',
    '## Análise de quem investigou', '', quoted(attempt.conclusion), '',
    '## Contrato e escopo', '', 'GET /chamados · OpenAPI v' + version + '. ' + a.contract.feedback[a.contract.correct], '',
    '## Conferência da aprendizagem', '',
    attempt.evidenceChoice === reportEvidence(a).correct ? 'Comparação objetiva das respostas: ' + reportEvidence(a).options[reportEvidence(a).correct] : 'Investigação registrada antes da etapa de comparação adicional.',
    'A clareza da análise escrita é autoavaliada.', '',
    '## Reprodução e evidências', '',
    'Simulação local do Curva Aberta com quatro chamados fictícios. Esta investigação não enviou requisições a um servidor.', '',
    'Para reproduzir, abra a pasta da oficina com o SDK .NET 10, inicie a API com o comando abaixo e faça cada pedido no Bruno usando a base http://127.0.0.1:5081.', '',
    '    dotnet run --file Chamados.cs -- --urls http://127.0.0.1:5081', '',
    ...evidence,
    '## Limites e próximos passos', '', 'O resultado vale para esta versão e esta amostra. Confirme o contrato e os dados do ambiente antes de aplicar a recomendação.', '',
    quoted(attempt.next), '',
  ].join('\n');
}
