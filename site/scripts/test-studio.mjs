import assert from 'node:assert/strict';
import { test } from 'node:test';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { loadTypeScript } from './load-typescript.mjs';

const source = name => loadTypeScript(path.resolve('src', name + '.ts'));
const { guidedIds, getGuidedLesson, setupLesson } = source('data/guidedCourse');
const { challengeCases, firstMismatch, explainDifference, explainCompilerError, studioChallenges } = source('data/studioChallenges');
const { studioKey, readStudio, saveStudio, parseStudio } = source('studioProgress');
const edits = {
  I01: s => s.replace('Bem-vindo', 'Biblioteca aberta'),
  I02: s => s.replace('Ana', 'Lia!'),
  I03: s => s.replace('\n', '\nConsole.WriteLine("Conferir dados");\n'),
  I04: s => s.replaceAll('3', '6').replaceAll('2', '1'),
  I05: s => s.replace('3', '8'),
  I06: s => s.replaceAll('2', '4'),
  I07: s => s.replace('Meu primeiro programa', 'Total').replace('2', '3'),
  U06: s => s.replace('30', '29'),
  U07: s => s.replace('2', '0'),
  U08A: s => s,
  U08: s => s.replace('+ 5', '+ 10'),
  U09: s => s.replace('= 0;', '= 8;'),
  U10: s => s.replace('>=', '>'),
  U10P: s => s.replace('Sala lotada', 'Entrar na fila'),
  U11: s => s.replace('indice = 1', 'indice = 2'),
  U12: s => s.replace('3]', '3, 6]'),
  U13: s => s.replace('>= 5', '>= 2'),
  U14: s => s.replaceAll('2', '3'),
  U15: s => s.replace('fila.RemoveAt(1);', ''),
  M01: s => s.replace('Anunciar(15);', 'Anunciar(15);\nAnunciar(18);'),
  M02: s => s.replace('+ 5', '+ 8'),
  M03: s => s.replace('>= 30', '>= 29'),
  M04: s => s.replace('segundo.Id', 'primeiro.Id').replace('primeiro.Aberto', 'segundo.Aberto'),
  M05: s => s.replace('> 30', '>= 30'),
};

export const challengeFixtures = guidedIds.map(id => {
  const lesson = getGuidedLesson(id) ?? setupLesson;
  return { id, code: edits[id](studioChallenges[id].starterCode ?? lesson.code), cases: challengeCases(id) };
});

test('cada aula oferece uma alteração executável e uma pergunta de reflexão', () => {
  assert.deepEqual(Object.keys(studioChallenges), guidedIds);
  for (const { id, code, cases } of challengeFixtures) {
    const lesson = getGuidedLesson(id) ?? setupLesson;
    const challenge = studioChallenges[id];
    assert.ok(challenge.task.length > 25 && challenge.hint.length > 25 && challenge.check.includes('?'), id);
    assert.ok(code !== lesson.code || cases[0].input !== lesson.input, id);
    assert.notEqual(cases[0].output, lesson.output, id);
    assert.ok(cases.length >= 1 && cases.length <= 4, id);
    assert.equal(firstMismatch(cases, []), 0);
    assert.equal(firstMismatch(cases, cases.map(c => ({ output: c.output ? c.output + '\r\n' : '' }))), -1);
    assert.equal(firstMismatch(cases, [{ output: lesson.output }]), 0);
    assert.equal(firstMismatch(cases, [{ output: cases[0].output, error: 'Falhou' }]), 0);
    if (cases.length > 1) assert.equal(firstMismatch(cases, [cases[0]]), 1);
  }
});

test('desafios avançados variam entradas e rejeitam saídas constantes', () => {
  for (const id of ['M02', 'M03', 'M05']) {
    const { starterCode, tests: cases } = studioChallenges[id];
    assert.match(starterCode, /Console\.ReadLine\(\)/);
    assert.equal(new Set(cases.map(c => c.input)).size, cases.length);
    for (const output of new Set(cases.map(c => c.output))) {
      assert.notEqual(firstMismatch(cases, cases.map(() => ({ output }))), -1, id);
    }
  }
  const cases = challengeCases('M05');
  assert.ok(cases.some(c => c.input === '' && c.output === ''));
  assert.ok(cases.some(c => c.input !== '' && c.output === ''));
  assert.notEqual(firstMismatch(cases, cases.map(c => ({ output: c.output || '\n' }))), -1);
  assert.match(explainDifference('91', ''), /Nenhuma linha era esperada/);
});

test('diferenças e diagnósticos apontam a correção em português', () => {
  assert.match(explainDifference('A\nB', 'A\nb'), /linha 2.*maiúsculas/);
  assert.match(explainDifference('A', 'A\nB'), /Faltou a linha 2/);
  assert.match(explainDifference('A\nB', 'A'), /extras/);
  assert.match(explainDifference('', 'A'), /WriteLine/);
  assert.match(explainCompilerError('CS1002: ; expected'), /ponto e vírgula/);
  assert.equal(explainCompilerError('O divisor é zero.'), 'O divisor é zero.');
});

test('rascunhos são independentes e mudanças posteriores preservam o registro anterior', () => {
  const store = new Map();
  globalThis.localStorage = { setItem: (key, value) => store.set(key, value), getItem: key => store.get(key) };
  try {
    const edit = { code: 'Console.WriteLine("Olá");', input: '' };
    assert.equal(saveStudio('I01', { ...edit, completedAt: '2025-01-01' }), true);
    assert.equal(readStudio().lessons.I01.completedAt, undefined);
    assert.equal(saveStudio('I01', edit, true), true);
    const passed = readStudio().lessons.I01.completedAt;
    assert.ok(passed);
    saveStudio('I01', {code:'', input:''});
    saveStudio('U08', { ...edit, input:'23' });
    const saved = readStudio();
    assert.equal(saved.lessons.I01.completedAt, passed);
    assert.equal(saved.lessons.I01.code, '');
    assert.equal(saved.lastLesson, 'U08');
    assert.equal(saved.lessons.U08.input, '23');
    assert.ok(store.get(studioKey));
    assert.equal(saveStudio('U08', {code:' '.repeat(8001), input:''}), false);
    assert.deepEqual(parseStudio({ lastLesson:'U08', lessons: { bad:edit, U08:{}, I01:{...edit, completedAt:'x'} } }), { lessons:{I01:edit} });
  } finally { delete globalThis.localStorage; }
});

// Set CURVA_DOTNET=dotnet to exercise all reference solutions against the desktop SDK.
if (process.env.CURVA_DOTNET) test('as 24 soluções do editor passam nos 37 casos e os filtros incorretos falham com .NET 10', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'curva-studio-'));
  const run = (args, input = '') => execFileSync(process.env.CURVA_DOTNET, args, { cwd, input, encoding:'utf8', timeout:60000 });
  try {
    fs.writeFileSync(path.join(cwd, 'ConsoleTest.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable><NuGetAudit>false</NuGetAudit></PropertyGroup></Project>');
    let count = 0;
    for (const { id, code, cases } of challengeFixtures) {
      fs.writeFileSync(path.join(cwd, 'Program.cs'), code);
      run(['build','-m:1','--nologo',...(count ? ['--no-restore'] : [])]);
      const results = cases.map(c => ({ output: run(['bin/Debug/net10.0/ConsoleTest.dll'], c.input) }));
      assert.equal(firstMismatch(cases, results), -1, id);
      count += cases.length;
    }
    assert.equal(count, 37);

    const { code, cases } = challengeFixtures.find(f => f.id === 'M05');
    const mutants = [
      ['limite exclusivo', 'pedido.Aberto && pedido.Minutos > 30'],
      ['limite antecipado', 'pedido.Aberto && pedido.Minutos >= 29'],
      ['ignora estado', 'pedido.Minutos >= 30'],
      ['ignora minutos', 'pedido.Aberto'],
      ['qualquer condição', 'pedido.Aberto || pedido.Minutos >= 30'],
    ];
    for (const [name, rule] of mutants) {
      fs.writeFileSync(path.join(cwd, 'Program.cs'), code.replace('pedido.Aberto && pedido.Minutos >= 30', rule));
      run(['build', '-m:1', '--nologo', '--no-restore']);
      const results = cases.map(c => ({ output: run(['bin/Debug/net10.0/ConsoleTest.dll'], c.input) }));
      assert.notEqual(firstMismatch(cases, results), -1, name);
    }
  } finally { fs.rmSync(cwd, { recursive:true, force:true }); }
});

test('modos e snapshot aprovado são independentes, inclusive após novas edições', () => {
  const store = new Map();
  globalThis.localStorage = { setItem: (k, v) => store.set(k, v), getItem: k => store.get(k) };
  try {
    const approved = { code: 'aprovado', input: 'entrada aprovada' };
    saveStudio('I01', approved, true);
    const snapshot = readStudio().lessons.I01.approved;
    assert.deepEqual(snapshot, { ...approved, completedAt: snapshot.completedAt });
    saveStudio('I01', { code: 'livre', input: 'entrada livre' }, true, 'free');
    saveStudio('I01', { code: 'editado', input: '' });
    const record = readStudio().lessons.I01;
    assert.equal(record.code, 'editado');
    assert.equal(record.freeDraft.code, 'livre');
    assert.deepEqual(record.approved, snapshot);
    saveStudio('I01', snapshot);
    assert.equal(readStudio().lessons.I01.code, 'aprovado');
    saveStudio('I01', record);
    assert.equal(readStudio().lessons.I01.code, 'editado');
    assert.deepEqual(readStudio().lessons.I01.approved, snapshot);
    assert.equal(parseStudio({ lessons: { I01: { ...approved, completedAt: '2026-01-01' } } }).lessons.I01.approved, undefined);
    assert.equal(saveStudio('I01', { code: 'x', input: 'x'.repeat(2001) }), false);
    globalThis.localStorage.setItem = () => { throw new Error('quota'); };
    assert.equal(saveStudio('I01', approved), false);
  } finally { delete globalThis.localStorage; }
});
