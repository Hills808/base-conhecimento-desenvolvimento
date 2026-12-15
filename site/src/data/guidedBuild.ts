export type Draft = { code: string; checked: boolean; solution: boolean; passedCode?: string };
type Build = { title: string; prompt: string; starter: string; hint: string; example: string; why: string };
const notice = 'Console.WriteLine("Retire sua senha");';
const start = 'int senha = 8;';
const show = 'Console.WriteLine(senha);';
export const builds: Record<string, Build> = {
  I02: {
    title: 'Escreva o primeiro aviso',
    prompt: 'Na recepção, queremos mostrar Retire sua senha. Complete a instrução no campo abaixo. Inclua as aspas retas que delimitam o texto.',
    starter: 'Console.WriteLine();', hint: 'Entre os parênteses, coloque a mensagem entre duas aspas duplas. Conserve o ponto e vírgula no fim.',
    example: notice, why: 'O que você precisou escrever no código que a pessoa na fila não vê?'
  },
  I03: {
    title: 'Organize os avisos',
    prompt: 'O painel deve mostrar Recepção na primeira linha e Retire sua senha na segunda. Escreva a instrução que falta e coloque as duas na ordem correta.',
    starter: notice, hint: 'Acrescente outra chamada de WriteLine antes da que já está no campo.',
    example: 'Console.WriteLine("Recepção");\n' + notice, why: 'O que aconteceria se as instruções trocassem de lugar?'
  },
  I04: {
    title: 'Calcule a próxima senha',
    prompt: 'O painel está juntando os caracteres 8 e 1 e mostra 81. Faça a soma de 8 e 1 na própria instrução, para mostrar 9.',
    starter: 'Console.WriteLine("8" + "1");', hint: 'Quando você quer somar números, o que acontece se tirar as aspas?',
    example: 'Console.WriteLine(8 + 1);', why: 'Como o mesmo sinal de mais produziu dois resultados diferentes?'
  },
  I05: {
    title: 'Mostre a senha pelo nome',
    prompt: 'A primeira linha guarda o número 8 com o nome senha. Acrescente uma linha para mostrar o valor guardado. Vamos trocar o 8 por outros números para verificar se o painel acompanha a mudança.',
    starter: start, hint: 'Dentro dos parênteses de WriteLine, escreva o nome da variável sem aspas.',
    example: start + '\n' + show, why: 'Por que escrever o número 8 diretamente não serviria para outra fila?'
  },
  I06: {
    title: 'Monte seu painel de senhas',
    prompt: 'A última senha foi 8. Escreva três instruções. Guarde 8 em uma variável inteira chamada senha, atualize essa mesma variável somando 1 e mostre o novo valor. O programa também precisa funcionar se o início for 20 ou 99.',
    starter: '', hint: 'Comece com int senha = 8; Na linha seguinte, use a senha atual do lado direito do sinal de igual. Na última, mostre a variável já atualizada.',
    example: [start, 'senha = senha + 1;', show].join('\n'), why: 'Se o painel começasse em 40, qual linha mudaria? E quais continuariam iguais?'
  }
};

type Result = { start?: number; expected: string; output: string };
type Check = { ok: boolean; message: string; cases: Result[] };
const error = (message: string, cases: Result[] = []): Check => ({ ok: false, message, cases });

// Intentionally small grammar for these five tasks. Never execute a learner's input.
export function checkBuild(id: string, code: string): Check {
  if (!Object.hasOwn(builds, id) || !code.trim() || code.length > 1000) return error('Escreva uma instrução para começar.');
  const lines = code.replace(/\r\n?/g, '\n').split('\n').map(s => s.trim()).filter(Boolean);
  const variable = id === 'I05' || id === 'I06';
  const total = id === 'I06' ? 3 : id === 'I03' || variable ? 2 : 1;
  if (lines.length > total) return error('Use ' + total + (total === 1 ? ' instrução' : ' instruções') + ', uma por linha.');
  for (const [i, line] of lines.entries()) {
    if (/[“”‘’]/.test(line)) return error('Use aspas retas (") na linha ' + (i + 1) + '. O teclado pode ter trocado por aspas curvas.');
    if (!line.endsWith(';')) return error('Na linha ' + (i + 1) + ', acrescente o ponto e vírgula no fim da instrução.');
  }
  if (variable && !/^int\s+senha\s*=\s*8\s*;$/.test(lines[0])) return error('Na primeira linha, declare senha com o tipo int e guarde o valor inicial 8.');
  if (lines.length < total) return error('Ainda falta uma instrução. ' + builds[id].hint);
  const update = id === 'I06';
  const assignment = update && /^senha\s*=\s*(.+?)\s*;$/.exec(lines[1]);
  if (update && !assignment) return error('A segunda linha precisa guardar o novo valor. Use senha à esquerda de =, sem repetir int.');
  const args: string[] = [];
  for (const line of lines.slice(variable ? total - 1 : 0)) {
    const match = /^Console\s*\.\s*WriteLine\s*\((.*)\)\s*;$/.exec(line);
    if (!match) return error('Confira o nome Console.WriteLine, as letras maiúsculas e os dois parênteses.');
    if (!match[1].trim()) return error('Entre os parênteses falta o que deve aparecer no painel.');
    args.push(match[1].trim());
  }
  if (!variable) {
    const words = args.map(arg => /^"([^"\\]*)"$/.exec(arg)?.[1]);
    const expected = id === 'I02' ? 'Retire sua senha' : id === 'I03' ? 'Recepção\nRetire sua senha' : '9';
    if (id === 'I04') {
      const expr = args[0].replace(/[ \t]*\+[ \t]*/, '+');
      if (!['8+1','1+8'].includes(expr)) {
        if (['"8"+"1"', '"8"+1', '8+"1"'].includes(expr)) return error('Ainda há texto na conta. O sinal de mais está juntando caracteres.', [{ expected, output: '81' }]);
        return error('Mostre a soma de 8 e 1. Queremos que o computador faça a conta.');
      }
    } else if (words.some(word => word === undefined)) return error('Use uma mensagem entre aspas duplas retas em cada instrução.');
    const output = id === 'I04' ? '9' : words.join('\n');
    return { ok: expected === output, message: output === expected ? (id === 'I04' ? 'A soma está certa. O painel mostra 9.' : 'O painel mostra o aviso esperado.') :
      id === 'I03' && words[1] === 'Recepção' ? 'A recepção ainda aparece por último. Confira a ordem das instruções.' : 'Compare as palavras, espaços e letras com o pedido.', cases: [{ expected, output }] };
  }
  const calculation = assignment && assignment[1].replace(/[ \t]*\+[ \t]*/, '+');
  const increments = calculation === 'senha+1' || calculation === '1+senha';
  const constant = (s: string) => /^(0|[1-9][0-9]{0,3})$/.test(s);
  if (update && !increments && !(calculation && constant(calculation))) return error('Nesta oficina, some a senha atual e 1. Depois guarde a soma na própria senha.');
  if (args[0] !== 'senha' && args[0] !== '"senha"' && !constant(args[0])) return error('Nesta etapa, mostre a variável senha diretamente. Faça a conta antes da exibição.');
  const cases = [8, 20, 99].map(start => {
    const value = increments ? start + 1 : update ? Number(calculation) : start;
    const output = args[0] === 'senha' ? String(value) : args[0] === '"senha"' ? 'senha' : args[0];
    return { start, expected: String(update ? start + 1 : start), output };
  });
  const ok = cases.every(test => test.expected === test.output);
  return { ok, cases, message: ok ? 'O painel acompanhou os três valores iniciais.' :
    args[0] === '"senha"' ? 'Entre aspas, senha vira uma palavra. Use o valor guardado.' : 'O número ficou fixo. Veja o que aconteceu com as outras duas filas.' };
}
