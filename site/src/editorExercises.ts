import { reinforcementFor } from './data/reinforcement';
import { repairExercise } from './data/repairExercises';
import { startPractice, type EditorPractice } from './editorPractice';
import type { Difficulty } from './studioProgress';

export function resumeExercise(id: string, issue: Difficulty, saved?: EditorPractice, lastPrediction?: number) {
  const diagnostic = issue.diagnostic ?? '';
  const signal = new Date(issue.at).toISOString();
  if (saved && saved.kind === issue.kind && saved.diagnostic === diagnostic) {
    if (saved.signal === signal) return saved;
    // Further edits in the main editor must not erase an unfinished repair.
    if (!saved.solvedAt) return { ...saved, signal };
  }
  const entry = startPractice(saved, signal, issue.kind, diagnostic);
  if (issue.kind === 'output' && saved?.kind !== 'output' && lastPrediction !== undefined)
    entry.variant = 1 - lastPrediction;
  return prepareExercise(id, entry);
}

export function prepareExercise(id: string, entry: EditorPractice) {
  const task = editorExercise(id, entry);
  return { ...entry, text: task.mode === 'prediction' ? '' : task.code };
}

type Task = {
  mode: 'logic' | 'compiler' | 'prediction';
  code: string; goal: string; line: number; hint: string; explanation: string;
  tests: { input: string; output: string }[];
  input?: string;
};

function rule(id: string, variant: number): Task | undefined {
  const second = variant === 1;
  const threshold = second ? 12 : 5;
  const filter = id === 'M05';
  const maximum = id === 'M03';
  if (!filter && !maximum && !['U09','U10','U10P'].includes(id)) return;
  const expression = filter ? 'aberto || valor >= ' + threshold :
    id === 'U09' ? 'valor >= 0 || valor < ' + threshold :
    maximum ? 'valor < ' + threshold : 'valor > ' + threshold;
  const goal = filter ? 'Aceite somente chamados abertos com pelo menos ' + threshold + ' minutos. A segunda linha diz se está aberto.' :
    id === 'U09' ? 'Aceite senhas de zero até ' + (threshold - 1) + ', incluindo os dois extremos.' :
    maximum ? 'Aceite grupos com até ' + threshold + ' pessoas, inclusive.' :
    'Aceite pedidos de pelo menos ' + threshold + ' unidades, inclusive.';
  const samples: [string, boolean][] = filter ?
    [[threshold + '\ntrue', true], [(threshold+1) + '\nfalse', false], [(threshold-1) + '\ntrue', false], [(threshold+1) + '\ntrue', true]] :
    id === 'U09' ? [['-1', false], ['0', true], [String(threshold-1), true], [String(threshold), false]] :
    [[String(threshold-1), maximum], [String(threshold), true], [String(threshold+1), !maximum]];
  return {
    mode: 'logic', goal,
    code: 'int valor = int.Parse(Console.ReadLine()!);\n' +
      (filter ? 'bool aberto = bool.Parse(Console.ReadLine()!);\n' : '') +
      'bool aceitar = ' + expression + ';\nConsole.WriteLine(aceitar);',
    line: filter ? 3 : 2,
    hint: filter || id === 'U09' ? 'Basta uma condição ser verdadeira ou as duas precisam valer?' :
      'O que deve acontecer quando o número é exatamente ' + threshold + '?',
    explanation: filter || id === 'U09' ? 'As duas condições precisam valer ao mesmo tempo. Compare os casos em que só uma vale.' :
      'O limite também é aceito. Compare o resultado no limite com o valor imediatamente anterior e o seguinte.',
    tests: samples.map(([input, ok]) => ({ input, output: ok ? 'True' : 'False' })),
  };
}

export function editorExercise(id: string, entry: EditorPractice): Task {
  if (entry.kind === 'compiler') {
    const task = repairExercise(entry.diagnostic, entry.variant);
    return { ...task, mode: 'compiler', tests: [{ input: '', output: task.output }] };
  }
  const logic = rule(id, entry.variant);
  if (logic) return logic;
  const drill = reinforcementFor(id, entry.variant);
  return { ...drill, mode: 'prediction', line: drill.focusLine,
    goal: 'Leia o programa sem executá-lo. Que texto aparece na tela?',
    tests: [{ input: drill.input ?? '', output: drill.output }] };
}
