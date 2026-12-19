import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { loadTypeScript } from './load-typescript.mjs';

const { billingStarter, billingCases } = loadTypeScript(path.resolve('src/billingChallenge.ts'));
const { firstMismatch } = loadTypeScript(path.resolve('src/data/studioChallenges.ts'));
const fixCombination = code => code.replace('status == "aberto" || dias', 'status == "aberto" && dias');
const fixLimit = code => code.replace('dias >= 30', 'dias > 30');

test('quatro casos cobrem 201/202/203, limite, pago, lista vazia e ordem de entrada', () => {
  assert.deepEqual(billingCases.map(({ input, output }) => ({ input, output })), [
    { input: '201 aberto 31\n202 pago 45\n203 aberto 30\n', output: '200 [201]' },
    { input: '203 aberto 30\n', output: '200 []' },
    { input: '202 pago 45\n', output: '200 []' },
    { input: '204 aberto 60\n205 aberto 2\n201 aberto 31\n206 pago 90\n', output: '200 [204,201]' },
  ]);
  for (const c of billingCases) {
    assert.match(c.input, /^(?:\d+ (?:aberto|pago) \d+\n)+$/);
    assert.match(c.output, /^200 \[(?:\d+(?:,\d+)*)?\]$/);
    assert(c.hint.trim().length > 0);
    const ids = c.input.trim().split('\n').filter(line => {
      const [, status, days] = line.split(' ');
      return status === 'aberto' && Number(days) > 30;
    }).map(line => Number(line.split(' ')[0]));
    assert.equal(c.output, '200 [' + ids.join(',') + ']');
  }
  assert.notEqual(fixCombination(billingStarter), billingStarter);
  assert.notEqual(fixLimit(billingStarter), billingStarter);
});

test('conferência rejeita constantes, ordem errada, resultados ausentes e erros', () => {
  const correct = () => billingCases.map(c => ({ output: c.output + '\r\n' }));
  assert.equal(firstMismatch(billingCases, correct()), -1);
  for (const c of billingCases) {
    assert.notEqual(firstMismatch(billingCases, billingCases.map(() => ({ output: c.output }))), -1);
  }
  const reordered = correct(); reordered[3] = { output: '200 [201,204]' };
  assert.equal(firstMismatch(billingCases, reordered), 3);
  assert.notEqual(firstMismatch(billingCases, []), -1);
  for (const error of ['CS1002: ; esperado', 'Falha de execução']) {
    assert.notEqual(firstMismatch(billingCases, correct().map(result => ({ ...result, error }))), -1);
  }
});

test('C# real: solução passa; operadores defeituosos, constantes e erros falham', {
  skip: !process.env.CURVA_DOTNET && 'Defina CURVA_DOTNET para executar com o SDK .NET.',
}, () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'curva-billing-'));
  const dotnet = process.env.CURVA_DOTNET;
  const options = { cwd: root, encoding: 'utf8', timeout: 60000,
    env: { ...process.env, DOTNET_NOLOGO: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1' } };
  const run = (args, input = '') => execFileSync(dotnet, args, { ...options, input });
  try {
    const major = Number(run(['--version']).trim().split('.')[0]);
    assert(major >= 8, 'SDK .NET 8 ou superior necessário');
    const framework = `net${major}.0`;
    fs.writeFileSync(path.join(root, 'Billing.csproj'), `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>${framework}</TargetFramework><NuGetAudit>false</NuGetAudit></PropertyGroup></Project>`);
    const program = path.join(root, 'Program.cs');
    const build = code => {
      fs.writeFileSync(program, code);
      return run(['build', '--nologo', '-m:1', '--verbosity', 'quiet']);
    };
    const outputs = () => billingCases.map(c => ({ output: run([`bin/Debug/${framework}/Billing.dll`], c.input) }));
    const solution = fixLimit(fixCombination(billingStarter));
    build(solution);
    assert.equal(firstMismatch(billingCases, outputs()), -1, 'duas correções');
    assert.equal(run([`bin/Debug/${framework}/Billing.dll`], '').trim(), '200 []', 'entrada sem títulos');
    for (const [name, code] of [
      ['inicial', billingStarter], ['só combinação corrigida', fixCombination(billingStarter)],
      ['só limite corrigido', fixLimit(billingStarter)],
      ['ordem indevidamente alterada', solution.replace('Console.WriteLine(', 'selecionados.Sort();\n        Console.WriteLine(')],
      ...[...new Set(billingCases.map(c => c.output))].map(output => [
        'constante ' + output, `using System; class Program { static void Main() { Console.WriteLine("${output}"); } }`,
      ]),
    ]) {
      build(code);
      assert.notEqual(firstMismatch(billingCases, outputs()), -1, name);
    }
    fs.writeFileSync(program, 'class Program { static void Main() { int x = ; } }');
    const compilation = spawnSync(dotnet, ['build', '--nologo', '--no-restore'], options);
    assert.ifError(compilation.error); assert.notEqual(compilation.status, 0);
    build('using System; class Program { static void Main() { throw new Exception("falha simulada"); } }');
    const execution = spawnSync(dotnet, [`bin/Debug/${framework}/Billing.dll`], { ...options, input: billingCases[0].input });
    assert.ifError(execution.error); assert.notEqual(execution.status, 0);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
