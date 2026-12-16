// .NET runs locally, with one cacheable download on the first execution.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const project = path.join(root, 'compiler');
const publish = path.join(project, 'bin', 'browser');
const output = path.join(root, 'public', 'csharp');
const dotnet = process.env.CURVA_DOTNET || 'dotnet';
fs.rmSync(publish, { force: true, recursive: true });
execFileSync(dotnet, ['publish', 'Curva.csproj', '-c', 'Release', '-o', publish, '-m:1'], {
  cwd: project, stdio:'inherit', env:{...process.env, DOTNET_CLI_TELEMETRY_OPTOUT:'1', DOTNET_NOLOGO:'1'}
});
const files = path.join(publish, 'wwwroot', '_framework');
const modules = fs.readdirSync(files).filter(file => /\.(wasm|js)$/.test(file)).sort();
if (!modules.includes('dotnet.js') || !modules.some(name => name.startsWith('Curva.') && name.endsWith('.wasm'))) {
  throw new Error('Publicação do editor incompleta.');
}
// A blob: URL has no directory. Provide a virtual base for URL resolution.
// The worker serves all modules from this bundle, with no network access.
const blocks = modules.map(file => {
  const bytes = fs.readFileSync(path.join(files, file));
  if (!file.endsWith('.js')) return bytes;
  return Buffer.from(bytes.toString().replaceAll('import.meta.url', '"https://runtime.invalid/dotnet.js"'));
});
const header = Buffer.from(JSON.stringify(modules.map((file, i) => [file, blocks[i].length])) + '\n');
const data = gzipSync(Buffer.concat([header,...blocks]), {level: 9});
const hash = createHash('sha256').update(data).digest('hex');
fs.mkdirSync(output, { recursive:true });
for (const name of fs.readdirSync(output)) {
  if (/^console-[0-9a-f]+\.bin$/.test(name)) fs.unlinkSync(path.join(output, name));
}
const file = 'console-' + hash.slice(0,16) + '.bin';
fs.writeFileSync(path.join(output,file),data);
fs.writeFileSync(path.join(output,'release.json'), JSON.stringify({file,hash}));
const assets = JSON.parse(fs.readFileSync(path.join(project,'obj','project.assets.json'), 'utf8'));
const packages = Object.keys(assets.packageFolders)[0];
for (const [id, items] of [
  ['microsoft.netcore.app.runtime.mono.browser-wasm', ['LICENSE.TXT', 'THIRD-PARTY-NOTICES.TXT']],
  ['microsoft.codeanalysis.csharp', ['ThirdPartyNotices.rtf']]
]) {
  const lib = Object.values(assets.libraries).find(v => v.path?.startsWith(id + '/'));
  const runtime = assets.project.frameworks['net10.0'].downloadDependencies?.find(item => item.name.toLowerCase() === id);
  const folder = lib?.path ?? path.join(id, runtime.version.match(/[0-9.]+/)[0]);
  for (const name of items) fs.copyFileSync(path.join(packages,folder,name),path.join(output,name));
}
console.log('C# para navegador · ' + file + ' · ' + (data.length / 1e6).toFixed(1) + ' MB sob demanda.');
