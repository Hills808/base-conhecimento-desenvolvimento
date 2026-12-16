// Runs once in an opaque origin. Only code, keyboard input and runtime bytes enter.
// Keep onmessage unset so .NET detects a standalone worker instead of a pthread.
self.addEventListener('message', async ({ data: { bundle, code, inputs } }) => {
  try {
    const bytes = new Uint8Array(await new Response(new Blob([bundle]).stream()
      .pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const end = bytes.indexOf(10);
    const index = JSON.parse(new TextDecoder().decode(bytes.subarray(0, end)));
    let position = end + 1;
    const modules = new Map();
    const libraries = new Map();
    for (const [name, length] of index) {
      const part = bytes.subarray(position, position + length);
      if (name.endsWith('.js')) modules.set(name, URL.createObjectURL(new Blob([part], {type: 'text/javascript'})));
      else libraries.set(name, part);
      position += length;
    }
    const { dotnet } = await import(modules.get('dotnet.js'));
    const runtime = await dotnet.withResourceLoader((_type, name) => {
      if (modules.has(name)) return modules.get(name);
      const file = libraries.get(name);
      if (!file) throw new Error('Biblioteca ausente: ' + name);
      return Promise.resolve(new Response(file, {headers:{'Content-Type':'application/wasm'}}));
    }).create();
    const { Curva } = await runtime.getAssemblyExports('Curva');
    self.postMessage({ state: 'compile' });
    const error = Curva.Compile(code);
    if (!error) self.postMessage({ state: 'run' });
    self.postMessage({ results: inputs.map(input => JSON.parse(error || Curva.Run(input))) });
  } catch (error) {
    console.error('Falha ao iniciar C#', error);
    self.postMessage({ state: 'failed' });
  }
}, {once:true});
