# Curva Aberta — site

Esta pasta contém a versão estática da base de conhecimento para GitHub Pages.
Os módulos e materiais são mantidos em `src/data/`. Atualizações do conteúdo do site devem ser feitas nesta pasta e publicadas pela ação `pages.yml`.

```sh
npm ci
npm run compiler
npm run dev
```

Para desenvolvimento, use Node.js 24 e SDK .NET 10. O comando `npm run compiler` gera o compilador local e deve ser repetido após alterações em `compiler/`. O site pode ser iniciado sem essa etapa para desenvolver as demais telas.

Antes de publicar, execute `npm run typecheck`, `npm test` e `npm run build`. O build já executa `npm run compiler` antes do Vite. A primeira compilação restaura os pacotes via NuGet. O pacote do editor, o índice e os avisos de licença são gerados em `public/csharp/` e não entram no Git nem na instalação offline inicial.

O editor executa programas curtos de console em um worker criado por um iframe isolado. Ele usa Roslyn e .NET WebAssembly. A aplicação busca o pacote ao executar pela primeira vez, confere o SHA-256 e, quando possível, mantém uma cópia local. Teste uma leitura de teclado, um erro de compilação e uma execução sem conexão ao atualizar o SDK. Para conferir as soluções do editor no SDK instalado, execute `CURVA_DOTNET=dotnet node --test scripts/test-studio.mjs` no Bash.

O endereço padrão é `https://hills808.github.io/base-conhecimento-desenvolvimento/`.
O progresso é salvo no navegador do visitante, sem conta nem sincronização entre domínios.
O conteúdo do repositório continua disponível nos guias Markdown.

A publicação é automática após alterações em `site/` na branch `main`.
