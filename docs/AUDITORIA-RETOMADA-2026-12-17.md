# Curva Aberta · retomada auditada em 17/12/2026

## Evidências e limites da recuperação

- A fonte verificável é o GitHub `Hills808/base-conhecimento-desenvolvimento`. O conteúdo interno de agentes e arquivos temporários da sessão anterior não foi recuperado; nenhuma conclusão depende dele.
- A `main` examinada está em `3ad8c4ffba967d7c72e9cde72b74465e468790c6`. O clone `curva-formacao` permanece limpo em `8e9baa798e4409115bc57e08e318269ac2f369d7`. A comparação do GitHub mostrou cinco commits à frente, nenhum atrás, desde esse clone. Os PRs encontrados são os sete anteriores, fechados; o último é o #9 de novembro. Não apareceu PR recente aberto nessa busca.
- O trabalho novo está em `curva-auditoria`, branch local `auditoria-2026-12-16` criada a partir da `origin/main` atualizada. Nem o clone antigo nem `curva-anexos` foram alterados.
- `curva-anexos` contém 12 arquivos próprios, com data de novembro. Onze caminhos existem no Git atual, mas seus hashes diferem. `backend/cloudflare/attachment-store.test.mjs` só foi encontrado nessa pasta, não no Git atual nem no clone antigo. Isso comprova a presença local do arquivo; a finalidade e a intenção de publicação não foram inferidas. Nenhum conteúdo dessa pasta foi enviado.

## Publicado e conferido

- Para o commit `3ad8c4f`, os quatro workflows de push consultados no GitHub terminaram com sucesso: Validar estudo e interface, Validar conteúdo, Publicar Curva Aberta e Validar primeiras práticas.
- Em um contexto isolado do Chromium, o endereço público abriu `?visao=plano`, `?visao=editor`, `?visao=reforco` e `?visao=simulador` com títulos e conteúdo próprios e sem alertas visíveis. O plano mostrou C#/APIs e 10/25/45 min; o editor listou as 24 aulas; reforço abriu a primeira variação; simulador apresentou a demanda Fila de acesso e suas quatro partes. A leitura não mudou o progresso do navegador habitual.
- No editor público, executar o exemplo padrão da aula 1 retornou `Bem-vindo`; o feedback apontou a diferença para `Biblioteca aberta`. Isso confirma carregamento e execução desse exemplo, não todos os desafios nem execução sem rede.
- O registro de 16/12 descreve 48 variações de reforço, duas demandas de API com quatro consultas cada, 29 casos de teste do editor, cópia local de estudo e pacote WebAssembly sob demanda. A checagem acima confirmou a entrada pública dessas funções; as contagens completas foram confrontadas com código e testes locais.

## Testes e achados na cópia isolada

- Antes das mudanças, `npm test` passou com 76 testes, mas `npm run typecheck` falhou no Windows: `DailyPlan.tsx` e `dailyPlan.ts` diferem só pela caixa e a importação escolheu o módulo errado. A correção renomeia o módulo de regras para `planSteps.ts` e atualiza três importações.
- O build encontrou uma comparação sensível a CRLF nos dois guias gerados. A conferência agora normaliza apenas as quebras de linha antes de comparar; o conteúdo gerado não muda.
- `npm audit` identificou um aviso crítico em Vite `8.0.13`, relativo ao servidor de desenvolvimento exposto na rede. A dependência de desenvolvimento foi fixada em `8.4.4`, com lock atualizado. O audit após a atualização informou zero avisos. Isso não implica um defeito demonstrado no site estático publicado.
- Após as mudanças, `npm run typecheck`, os 76 testes e `npm run build` passaram. O build gerou o compilador C# de 12,8 MB e os arquivos offline. A primeira tentativa de build foi bloqueada pela rede do ambiente; a execução com acesso aos pacotes oficiais concluiu. A execução local sem permissão de subprocessos .NET também falhou; a execução liberada concluiu.
- A inspeção do diff não mostrou erros de espaços. Não foram executados testes em aparelho físico, leitor de tela, importação interativa de backup, todas as 48 variações, as oito consultas no navegador ou perda real de conexão nesta retomada.

## Preservação e próximo checkpoint

- Os ajustes desta branch não mudam o visual, primeira aula, IDs e progressão das 24 aulas, chaves de progresso, backup, rotas, notas, anexos, Furina, API nem o serviço offline. O pacote do editor continua sob demanda. A versão publicada ainda é `3ad8c4f`; estas correções locais não foram publicadas.
- O diff foi revisto sem erros de espaços. Uma nova consulta ao remoto confirmou `origin/main` ainda em `3ad8c4f`.
- Próximo passo: abrir uma proposta de revisão para as três correções de compatibilidade/segurança. Após eventual integração e publicação aprovada, repetir a checagem de tipos, build, quatro rotas e uma execução do editor no endereço público. Manter `curva-anexos` intacta até seu propósito ser esclarecido.
