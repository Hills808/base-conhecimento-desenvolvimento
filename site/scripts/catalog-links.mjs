import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const links = new Set();
function walk(value) {
  if (typeof value === 'string' && /^https?:\/\//.test(value)) links.add(value);
  else if (Array.isArray(value)) value.forEach(walk);
  else if (value && typeof value === 'object') Object.values(value).forEach(walk);
}
for (const file of ['resources.json', 'laboratory.json', 'module-lessons.json']) walk(JSON.parse(fs.readFileSync(path.join(root, 'src/data', file), 'utf8')));
fs.writeFileSync(path.join(root, 'catalog-links.txt'), [...links].sort().join('\n') + '\n');
console.log(`${links.size} links extraídos dos dados para verificação de disponibilidade; isso não verifica gratuidade, idioma ou certificado.`);

// Targeted transport fallback for exact URLs that failed in the December link report.
// Keep this list in sync with .lychee.toml. Redirects may only use HTTPS.
const http1 = [
  'https://www.ets.org/toefl/test-takers/ibt/about.html',
  'https://www.youtube.com/@brunoapi',
  'https://www.youtube.com/playlist?list=PLk6PnAig6xXKg988f8Ewq1iFm4_ZH9nA5',
  'https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery'
];
const curl = promisify(execFile);
const checks = await Promise.allSettled(http1.map(async url => {
  const { stdout } = await curl('curl', [
    '--silent', '--show-error', '--location', '--proto', '=https', '--http1.1',
    '--retry', '2', '--max-time', '35', '--output', process.platform === 'win32' ? 'NUL' : '/dev/null',
    '--write-out', '%{response_code}', url
  ]);
  if (stdout === '403' || stdout === '429') {
    console.warn('::warning::Conferir manualmente. HTTP ' + stdout + ' em ' + url);
  } else if (!['200', '206'].includes(stdout)) {
    throw new Error('HTTP ' + stdout + ' em ' + url);
  } else console.log('HTTP ' + stdout + ' · ' + url);
}));
for (const check of checks) {
  if (check.status === 'rejected') {
    console.error(check.reason);
    process.exitCode = 1;
  }
}
