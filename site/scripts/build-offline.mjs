import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve(import.meta.dirname, '../dist');
const base = '/base-conhecimento-desenvolvimento/';
const files = [];
function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // The optional .NET bundle has its own cache on first use.
      if (dir !== root || entry.name !== 'csharp') visit(file);
    }
    else if (entry.name !== 'sw.js' && !['furina-buddy.png', 'furina-idle.webp', 'furina-dance.webp'].includes(entry.name)) files.push(file);
  }
}
visit(root); files.sort();
const hash = crypto.createHash('sha256').update('static-v2');
files.forEach(file => hash.update(path.relative(root, file).replaceAll(path.sep, '/')).update(fs.readFileSync(file)));
const version = hash.digest('hex').slice(0, 16);
const urls = files.map(file => base + path.relative(root, file).replaceAll(path.sep, '/'));
urls.push(base);
fs.writeFileSync(path.join(root, 'sw.js'), `// Generated from this build. Cache only this public study site.
const BASE = ${JSON.stringify(base)};
const PREFIX = 'curva-aberta-base-conhecimento-offline-';
const CACHE = PREFIX + ${JSON.stringify(version)};
const URLS = ${JSON.stringify(urls)};
const PUBLIC_FILES = new Set(URLS.map(name => new URL(name, self.location.origin).pathname));
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(URLS))));
self.addEventListener('activate', event => event.waitUntil(Promise.all([
  caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))),
  self.clients.claim()
])));
self.addEventListener('message', event => { if (event.data === 'APPLY_STUDY_UPDATE') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  // The public manifest contains only immutable study files. A module or font request
  // can have a different Origin header from cache.addAll, even on the same site.
  // Never use the shell for an unknown download or a service endpoint.
  const key = url.pathname === BASE + 'index.html' ? BASE : url.pathname;
  if (!PUBLIC_FILES.has(key)) return;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(key, { ignoreVary: true })) || fetch(event.request)
  ));
});

`);
console.log(`Offline version ${version}: ${urls.length} public files. Updates wait for explicit activation.`);
