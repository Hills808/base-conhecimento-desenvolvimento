import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTypeScript } from './load-typescript.mjs';

const { repairExercise, repairSolution } = loadTypeScript(
  fileURLToPath(new URL('../src/data/repairExercises.ts', import.meta.url)));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'curva-repair-'));

function run(...args) {
  const result = spawnSync(process.env.CURVA_DOTNET || 'dotnet', args, {
    cwd: root, encoding: 'utf8', input: '', timeout: 60000,
    env: { ...process.env, DOTNET_NOLOGO: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1' },
  });
  if (result.error) throw result.error;
  return result;
}

function success(...args) {
  const result = run(...args);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result.stdout.replaceAll('\r\n', '\n');
}

try {
  fs.writeFileSync(path.join(root, 'Repair.csproj'), `<Project Sdk="Microsoft.NET.Sdk">
    <PropertyGroup>
      <OutputType>Exe</OutputType>
      <TargetFramework>net10.0</TargetFramework>
      <ImplicitUsings>enable</ImplicitUsings>
    </PropertyGroup>
  </Project>`);
  success('restore', '--ignore-failed-sources');
  const build = ['build', '--no-restore', '--verbosity', 'quiet'];
  const file = path.join(root, 'Program.cs');
  for (const diagnostic of ['CS1002', 'CS1026', 'CS0103', 'CS1010', 'CS0029', 'CS9999']) {
    const expected = diagnostic === 'CS9999' ? 'CS1002' : diagnostic;
    assert.notEqual(repairExercise(diagnostic, 0).code, repairExercise(diagnostic, 1).code);
    for (const variant of [0, 1]) {
      const task = repairExercise(diagnostic, variant);
      const solution = repairSolution(diagnostic, variant);
      assert.deepEqual(Object.keys(task).sort(), ['code', 'explanation', 'goal', 'hint', 'line', 'output']);
      assert.deepEqual(repairExercise('error ' + diagnostic + ': mensagem', variant + 2), task);
      assert.ok(task.goal && task.hint && task.explanation && task.output);
      assert.doesNotMatch(solution, /Console\.Read/);
      fs.writeFileSync(file, task.code);
      const broken = run(...build);
      assert.equal(broken.status, 1, broken.stdout + broken.stderr);
      const errors = broken.stdout.split(/\r?\n/).filter(line => line.includes('Program.cs('));
      assert.ok(errors.some(line => line.includes('Program.cs(' + task.line + ',') &&
        line.includes(expected + ':')), broken.stdout);
      fs.writeFileSync(file, solution);
      success(...build);
      assert.equal(success('bin/Debug/net10.0/Repair.dll'), task.output + '\n');
      console.log(diagnostic, variant, 'OK');
    }
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
