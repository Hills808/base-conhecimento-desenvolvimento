import workerSource from './console-worker.js?raw';
import { codeLimit, inputLimit } from './studioProgress';

type Result = { output: string; error?: string; line?: number };
type Release = { file: string; hash: string };
const assets = import.meta.env.BASE_URL + 'csharp/';
const manifest = assets + 'release.json';
const cacheName = 'curva-aberta-compiler-v1';

async function bundle(signal: AbortSignal, progress: (label: string) => void) {
  const cache = await window.caches?.open(cacheName).catch(() => undefined);
  const previous = await cache?.match(manifest).catch(() => undefined);
  const fetchRelease = async (cached?: Response) => {
    const release = cached ?? await fetch(manifest, { signal, cache: 'no-cache' });
    if (!release.ok) throw new Error();
    const {file, hash}: Release = await release.json();
    if (!/^console-[0-9a-f]{16}\.bin$/.test(file) || !/^[0-9a-f]{64}$/.test(hash)) throw new Error();
    const url = assets + file;
    const local = await cache?.match(url).catch(() => undefined);
    if (!local) progress('Baixando o compilador de C# (cerca de 13 MB)…');
    const response = local ?? await fetch(url, { signal });
    if (!response.ok) throw new Error();
    const data = await response.arrayBuffer();
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    if (Array.from(digest, b => b.toString(16).padStart(2,'0')).join('') !== hash) {
      if (local) await cache?.delete(url);
      throw new Error();
    }
    if (cache && !cached && !signal.aborted) {
      try {
        if (!local) await cache.put(url, new Response(data));
        await cache.put(manifest, Response.json({ file, hash }));
        for (const request of await cache.keys()) {
          if (request.url.endsWith('.bin') && !request.url.endsWith('/' + file)) await cache.delete(request);
        }
      } catch { /* Continue with the verified bytes even without persistent storage. */ }
    }
    return data;
  };
  if (previous && !navigator.onLine) return fetchRelease(previous);
  try { return await fetchRelease(); } catch (error) {
    if (!previous || signal.aborted) throw error;
    return fetchRelease(previous);
  }
}

// Student code is never inserted in HTML. An isolated worker sends only
// execution status and the result back through a private channel.
const sandbox = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-curva' blob: 'wasm-unsafe-eval'; worker-src blob:">
<script nonce="curva">
addEventListener('message', event => {
  if (event.source !== parent) return;
  const {workerSource, payload} = event.data;
  const port = event.ports[0];
  const url = URL.createObjectURL(new Blob([workerSource], {type:'text/javascript'}));
  const worker = new Worker(url);
  worker.onmessage = ({data}) => port.postMessage(data);
  worker.onerror = () => port.postMessage({state:'failed'});
  port.onmessage = () => worker.terminate();
  worker.postMessage(payload, [payload.bundle]);
}, {once:true});
</script>`;

export async function runCSharpCases(code: string, inputs: string[], signal: AbortSignal,
  onProgress: (label: string) => void): Promise<Result[]> {
  const failure = (error: string) => inputs.map(() => ({ output: '', error }));
  if (!code.trim() || code.length > codeLimit || inputs.some(i => i.length > inputLimit) || inputs.length > 4)
    return failure('Confira o tamanho do programa e da entrada.');
  if (!window.WebAssembly || !window.DecompressionStream || !crypto.subtle)
    return failure('Use uma versão recente do navegador para executar o C#.');
  signal.throwIfAborted();
  const downloading = new AbortController();
  const cancel = () => downloading.abort();
  signal.addEventListener('abort', cancel, { once:true });
  const limit = window.setTimeout(cancel, 90_000);
  let data: ArrayBuffer;
  try {
    data = await bundle(downloading.signal, onProgress);
  } catch {
    signal.throwIfAborted();
    return failure('Não consegui abrir o compilador. Confira a conexão e tente de novo. Seu código continua no editor.');
  } finally {
    clearTimeout(limit);
    signal.removeEventListener('abort', cancel);
  }
  signal.throwIfAborted();
  onProgress('Preparando o C# neste dispositivo…');
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.title = 'Execução isolada de C#';
    const stop = () => {
      channel.port1.postMessage('stop');
      channel.port1.close();
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      frame.remove();
    };
    const abort = () => { stop(); reject(new DOMException('Interrompido', 'AbortError')); };
    let timer = window.setTimeout(() => {
      stop();
      resolve(failure('O compilador demorou a iniciar. Tente novamente em uma aba nova.'));
    }, 45_000);
    signal.addEventListener('abort', abort, { once: true });
    channel.port1.onmessage = ({ data: message }) => {
      if (message.state === 'compile') {
        onProgress('Compilando o programa…');
      } else if (message.state === 'run') {
        onProgress('Executando o programa…');
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          stop();
          resolve(failure('O programa passou de 15 segundos. Confira se o laço consegue terminar.'));
        }, 15_000);
      } else {
        stop();
        resolve(message.results ?? failure('A execução parou. Tente um programa menor e confira os recursos usados.'));
      }
    };
    frame.onload = () => {
      frame.contentWindow?.postMessage({ workerSource, payload: { bundle: data, code, inputs } }, '*', [channel.port2, data]);
    };
    frame.srcdoc = sandbox;
    document.body.append(frame);
  });
}
