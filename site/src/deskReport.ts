import type { Case } from './data/deskCases';
import { evidence, version, type RecordData } from './deskProgress';

export function report(c: Case, record: RecordData) {
  const pair = evidence(c, record);
  const blocks = pair.flatMap((run, i) => run ? [
    '### ' + (i ? 'B' : 'A') + ' · ' + c.actions[i], '',
    '    GET ' + run.path, '    HTTP ' + run.status, '',
    ...JSON.stringify(run.body, null, 2).split('\n').map(line => '    ' + line), '',
  ] : []);
  const note = record.note.trim().replace(/\r\n?/g, '\n').split('\n').map(line => '    ' + line).join('\n');
  return [
    '# Investigação de API · ' + c.title, '',
    record.completedAt ? 'Registrada em ' + record.completedAt : 'Rascunho em andamento', '',
    '## Pedido da equipe', '', c.message, '',
    '## Hipótese inicial', '', record.prediction === null ? 'Pendente' : c.options[record.prediction], '',
    '## Ambiente e reprodução', '',
    'Simulação no Curva Aberta com quatro chamados fictícios. Contrato OpenAPI v' + version + '. Para reproduzir no kit local, inicie Chamados.cs e use http://127.0.0.1:5081 como base no Bruno. A simulação não executou o servidor .NET.', '',
    ...blocks, ...(!pair.every(Boolean) ? ['Falta registrar uma ou mais consultas do par.', ''] : []),
    '## Minha conclusão', '', note || 'Pendente', '',
    '## Pergunta de revisão', '', c.challenge, '',
    record.review === null ? 'Pendente' : 'Minha resposta — ' + c.transfer[record.review], '',
    '## Limites e próximo teste', '',
    'Este resultado vale para a versão e os dados de exemplo. Verifique o contrato e o ambiente antes de generalizar.', '',
    c.next, '',
  ].join('\n');
}

export function downloadReport(c: Case, record: RecordData) {
  const url = URL.createObjectURL(new Blob([report(c, record)], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'curva-aberta-' + c.id + '.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
