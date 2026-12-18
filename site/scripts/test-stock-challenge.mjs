import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { loadTypeScript } from './load-typescript.mjs';

const { stockStarter, stockCases } = loadTypeScript(path.resolve('src/stockChallenge.ts'));
const { firstMismatch } = loadTypeScript(path.resolve('src/data/studioChallenges.ts'));
const fixEquality = code => code.replace('quantidade >= estoque', 'quantidade > estoque');
const fixMissing = code => code.replace('int faltam = estoque - quantidade;', 'int faltam = quantidade - estoque;');

test('quatro casos com entrada em duas linhas e saída contratada em uma linha', () => {
  assert.deepEqual(stockCases.map(({ input, output }) => ({ input, output })), [
    { input: '8\n5\n', output: '409 faltam=3' },
    { input: '5\n5\n', output: '200 saldo=0' },
    { input: '3\n5\n', output: '200 saldo=2' },
    { input: '4\n12\n', output: '200 saldo=8' },
  ]);
  for (const c of stockCases) {
    assert.match(c.input, /^\d+\n\d+\n$/);
    assert.match(c.output, /^(200 saldo|409 faltam)=\d+$/);
    assert(c.hint.trim().length > 0);
  }
  assert.equal((stockStarter.match(/Console.ReadLine\(\)/g) || []).length, 2);
  assert.notEqual(fixEquality(stockStarter), stockStarter);
  assert.notEqual(fixMissing(stockStarter), stockStarter);
});

test('conferência rejeita saídas constantes, respostas incorretas, ausentes e erros', () => {
  assert.equal(firstMismatch(stockCases, stockCases.map(c => ({ output: c.output + '\r\n' }))), -1);
  for (const c of stockCases) {
    assert.notEqual(firstMismatch(stockCases, stockCases.map(() => ({ output: c.output }))), -1);
  }
  assert.notEqual(firstMismatch(stockCases, []), -1);
  const wrong = stockCases.map(c => ({ output: c.output }));
  wrong[0] = { output: '409 faltam=-3' };
  assert.equal(firstMismatch(stockCases, wrong), 0);
  for (const error of ['CS1002: ; esperado', 'Falha de execução']) {
    const results = stockCases.map(c => ({ output: c.output, error }));
    assert.notEqual(firstMismatch(stockCases, results), -1);
  }
});

test('C# real: duas correções passam; defeitos isolados, constantes e erros falham', {
  skip: !process.env.CURVA_DOTNET && 'Defina CURVA_DOTNET para executar com o SDK .NET.',
}, () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'curva-stock-'));
  const dotnet = process.env.CURVA_DOTNET;
  const options = { cwd: root, encoding: 'utf8', timeout: 60000,
    env: { ...process.env, DOTNET_NOLOGO: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1' } };
  const run = (args, input = '') => execFileSync(dotnet, args, { ...options, input });
  try {
    const major = Number(run(['--version']).trim().split('.')[0]);
    assert(major >= 8, 'SDK .NET 8 ou superior necessário');
    const framework = `net${major}.0`;
    fs.writeFileSync(path.join(root, 'Stock.csproj'), `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>${framework}</TargetFramework><NuGetAudit>false</NuGetAudit></PropertyGroup></Project>`);
    const program = path.join(root, 'Program.cs');
    const build = code => {
      fs.writeFileSync(program, code);
      return run(['build', '--nologo', '-m:1', '--verbosity', 'quiet']);
    };
    const outputs = () => stockCases.map(c => ({ output: run([`bin/Debug/${framework}/Stock.dll`], c.input) }));
    const solution = fixMissing(fixEquality(stockStarter));
    build(solution);
    assert.equal(firstMismatch(stockCases, outputs()), -1, 'solução completa');
    for (const [name, code] of [
      ['inicial', stockStarter], ['só igualdade corrigida', fixEquality(stockStarter)],
      ['só falta corrigida', fixMissing(stockStarter)],
      ...stockCases.map(c => ['saída constante ' + c.output, `using System; class Program { static void Main() { Console.WriteLine("${c.output}"); } }`]),
    ]) {
      build(code);
      assert.notEqual(firstMismatch(stockCases, outputs()), -1, name);
    }
    fs.writeFileSync(program, 'class Program { static void Main() { int x = ; } }');
    const compilation = spawnSync(dotnet, ['build', '--nologo', '--no-restore'], options);
    assert.ifError(compilation.error);
    assert.notEqual(compilation.status, 0, 'erro de compilação deve falhar');
    build('using System; class Program { static void Main() { throw new Exception("falha simulada"); } }');
    const execution = spawnSync(dotnet, [`bin/Debug/${framework}/Stock.dll`], { ...options, input: stockCases[0].input });
    assert.ifError(execution.error);
    assert.notEqual(execution.status, 0, 'erro de execução deve falhar');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
