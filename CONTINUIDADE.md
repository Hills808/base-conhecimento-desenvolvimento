# Curva Aberta — registro de continuidade

Atualizado em 19/12/2026 (São Paulo). Cada seção registra o estado verificado na data da respectiva revisão. Consulte a seção mais recente para retomar o trabalho.

## Fonte e estrutura

- Repositório: `Hills808/base-conhecimento-desenvolvimento`, branch `main`.
- Site: <https://hills808.github.io/base-conhecimento-desenvolvimento/>.
- Interface em `site/`: React 19 + Vite 8, entrada `site/src/main.tsx`, aplicação `site/src/App.tsx`.
- `.github/workflows/pages.yml` compila `site/` e publica `site/dist` automaticamente após alterações em `site/**` na `main`.
- Base inspecionada nesta retomada: `d1487e4c6eeca676995d2eec3da5fd230c8ae352`. Publicação e validação de conteúdo desse commit estão aprovadas no GitHub Actions.
- Contexto recuperado do chat “Curadoria de Aprendizado Grátis” e confrontado com arquivos e commits atuais. Não recriar o projeto nem substituir o site por outro serviço.

## Decisões preservadas

- Nome: Curva Aberta. Público: estudantes de tecnologia; explicações simples, do básico ao avançado, português e prática.
- Laboratório alinhado às necessidades de estudo do Henrique na XP: HTTP/Bruno, Swagger, APIs .NET, MCP com C#, tools, agentes, roteamento, contratos, RAG e skills. Exemplos públicos usam dados fictícios.
- Preservar progresso local, Continue daqui, checklists, modo foco, revisão futura, critérios de conclusão, kits e filtros de nível.
- Preservar curadoria por idioma, duração, certificado e indicação de uso.
- Visual jovem e legível; Skiper UI como inspiração. A iniciativa de vídeos curtos permanece pausada.
- Furina: nome, personalidade e aparência aprovados devem ser preservados; referência declarada pelo usuário é Yuki Suou. As artes existentes são a referência concreta para futuras modificações. Não redesenhar pela memória do nome da personagem.
- Furina funciona sem IA, com dicas contextuais e comportamentos programados.

## Estado confirmado na retomada

| Área | Evidência no código | Estado |
| --- | --- | --- |
| Hub e navegação | App, StudyResume e módulos lazy | Dez áreas, busca, atalhos e Continue daqui existentes |
| Aprendizagem | ModuleJourney, Laboratory, StudyFocus, PracticeStudio | Checklists, critérios, foco, rascunhos e revisões existentes |
| Conteúdo | Validadores e dados em `site/src/data/` | 45 níveis, 63 situações explicadas, 59 casos, 14 oficinas/42 exemplos, 8 simulações didáticas |
| Curadoria | resourceMeta, filtros de ModuleJourney e Laboratory | Metadados e filtros existentes |
| Furina | AnimatedMascot, furina-motion e FURINA.md | Rig DOM hierárquico, transições, pausa, ocultação, posição e comemoração existentes |
| Modo escuro | Nenhum seletor/controle de tema na base inspecionada | Não estava implementado; blocos escuros isolados não eram um tema global |

## Alteração desta retomada: tema de estudo

- `site/src/ThemePicker.tsx`: seletor sempre visível na barra, com Claro, Escuro e Sistema. Sistema acompanha a preferência do dispositivo; escolha manual tem prioridade e fica salva.
- `site/index.html`: inicialização antes da primeira pintura, inclusive em links diretos. `color-scheme` e `theme-color` acompanham o tema.
- `site/src/theme.css`: paleta noturna e estados de interação em início, catálogo, aulas, laboratório, exercícios, feedback, foco, atalhos, formulários e controles da Furina. Seletores incluem o tema no HTML para prevalecer sobre estilos carregados sob demanda.
- Paleta: fundo `#151c2a`, superfície `#1d2738`, texto `#e5eaf3`, apoio `#b4c0d4`, links `#abb8ff`, contorno `#41516a`; botões preenchidos usam texto escuro sobre azul claro.
- Layout e tipografia existentes preservados. Menu recolhido até 1100px para acomodar o seletor; controles de pelo menos 44px, incluindo celular.
- Chave nova isolada: `curva-aberta-theme-v1`. Sem alteração das chaves de progresso, revisão, foco, respostas ou Furina. Sincronização entre abas; armazenamento indisponível permite uso durante a visita.

## Validação desta retomada

- Build de produção e todos os validadores do projeto aprovados.
- TypeScript sem erros com os tipos React 19 e Vite disponíveis no ambiente de validação. Esses pacotes de tipos foram usados somente localmente; dependências do projeto não foram alteradas.
- Inicialização de tema: 20 combinações de preferência salva, tema do sistema, valor inválido e armazenamento bloqueado aprovadas em Node com ambiente simulado.
- Contraste calculado dos pares principais: texto/superfície 12,43:1; apoio/bloco 6,74:1; link/superfície 7,88:1; botão 8,49:1; apoio/aviso 6,66:1. Isso verifica a paleta, não constitui auditoria WCAG completa da página.
- Publicação inicial desta alteração: `0c25e0a6f778f067e0860438a3a43b2c52f3513b`; build, deploy Pages, Markdown e links aprovados no GitHub Actions.
- Correções de contraste: `2341a0853657aca8557dce79d39e0cba5724c642`; publicação e validação de conteúdo aprovadas. Site observado novamente após esse deploy.
- Navegador desktop: escolha Escuro aplicada, cores computadas conferidas e ausência de overflow horizontal na página inicial. Claro/Escuro na primeira oficina preservou uma resposta escrita; preferência e resposta continuaram após recarga. Texto de teste removido pela interface.
- Navegação para módulo de APIs e carregamento tardio das aulas, abertura/fechamento da dica da Furina e do painel de atalhos verificados. Contraste calculado sobre os elementos de texto renderizados identificou ajustes no logotipo, números de marco, teclas dos atalhos e apresentação da biblioteca; ajustes incorporados nesta alteração.
- Após as correções, nenhuma falha de contraste textual foi encontrada nas telas observadas do início, módulo de APIs, atalhos e modo foco expandido. O cálculo simples apontou o símbolo decorativo da marca por estar posicionado fora da caixa de fundo do pai; não se trata de conteúdo de leitura. Esta amostragem não cobre todos os estados, temas e aulas nem substitui auditoria WCAG completa.
- Preferência Escuro reaplicada ao abrir uma segunda aba; troca para Claro sincronizada com a aba original. Sistema aplicado conforme a configuração atual (clara) do navegador. Mudança real da configuração do sistema não foi emulada.
- Escape fechou os atalhos; modo foco expandido apresentou campos e ações legíveis no tema escuro. Logs examinados mostraram falhas da extensão de automação, sem erro de aplicação identificado nesses fluxos.
- Captura do início em tema escuro preservada. Testes de desktop em viewport 1363 × 936; não foi realizado teste de toque ou viewport móvel.
- O driver de navegador disponível não oferece emulação de viewport móvel nem alteração da preferência de cores do sistema. Responsividade é revisada no CSS; não declarar homologação em aparelho físico. Python Playwright e agent-browser CLI não estão disponíveis; usar o navegador CUA autorizado.

## Furina: pendências reais

- A base atual inclui cinco recortes WebP: cabeça com cabelo/olhos abertos, torso, dois braços inteiros e pernas juntas. `furina-buddy.png` e WebPs anteriores também permanecem no repositório.
- Não existe `.riv`, projeto Spine, skeleton JSON exportado ou atlas. Não apresentar o controlador atual como animação Rive/Spine final.
- Para piscar, deformar cabelo e dançar com articulações independentes, faltam pálpebras, rosto sem cabelo, mechas separadas, braços/antebraços/mãos e pernas/coxa/canela/pé com preenchimento sob articulações, no mesmo registro visual. Lista técnica em `site/public/furina-rig/rig-plan.json` e `site/FURINA.md`.
- Esta retomada altera somente as cores das dicas e controles, preservando artes, geometria, animações e comportamento.
- Pendentes: teste em celular físico, leitor de tela e futura expansão da arte/rig antes de considerar a animação final concluída.

## Skills lidas nesta retomada

SKILL.md integrais: personal-context, rive, spine-animation, frontend-design, web-design-guidelines, webapp-testing, agent-browser e vercel-react-best-practices. Todas as skills exigidas estão acessíveis na versão instalada.

- Design: plano de paleta e contraste preservando a identidade existente.
- Interface: critérios locais de foco, controles nativos, touch targets e tema do navegador.
- React: inicialização sem clarão, estado restrito ao seletor e limpeza de listeners.
- Rive/Spine: análise dos assets e das limitações do rig, com referências manipulating-shapes e spine-json-spec; nenhum runtime foi adicionado.
- Testes/navegador: reconhecimento antes de ações, verificação da publicação e uso do driver autorizado. Helper `with_server.py --help` consultado.


## Skills adicionais — 03/10/2026

- Pedido: pesquisar e instalar as skills recomendadas para evoluir a plataforma.
- Instalações confirmadas: accessibility-compliance, design-system-patterns, interaction-design, ui-ux-pro-max, systematic-debugging, mcp-builder e rag-implementation. As sete skills anteriores de design, React, navegador, testes e animação continuam disponíveis.
- Criada e instalada curva-aberta-curadoria: regras de material gratuito, português, duração/certificado verificáveis, pré-requisitos, prática, critérios de conclusão e preservação das decisões do projeto.
- UI/UX Pro Max inclui scripts, dados e referências; seus caminhos foram adaptados para a instalação pessoal. Uma consulta local de contraste executou com sucesso.
- MCP Builder foi instalado com limites explícitos para tratar fontes externas como referências e executar avaliações com serviços reais apenas dentro da tarefa autorizada. Seus exemplos continuam sendo Python/TypeScript; C# exige adaptação ao SDK real.
- React Doctor permanece pendente: a verificação automática de segurança recusou o pacote original e uma adaptação que limitava o seguimento de guias externos, sem indicar o trecho responsável. Não declarar esta skill instalada.
- Validação: metadados e estrutura das oito novas skills aprovados; sintaxe dos scripts Python importados e do helper de depuração conferida. A curadoria passou por avaliação independente com materiais parcialmente pagos, legendas em português, duração e certificado desconhecidos: apresentou seleção provisória e critérios baseados em prática, sem inventar verificações externas.
- Instalar uma skill não instala automaticamente todos os CLIs, SDKs, serviços ou runtimes necessários ao seu uso. Não foram realizadas novas alterações na interface ou nas animações neste pedido.

## Estudo de implementação — 03/10/2026

- Pedido: ler e aplicar as skills pertinentes para estudar a evolução completa do site.
- Base da auditoria: `b6747ff60e3918c0b26259a601a6a848d40b38a8`. Estrutura confirmada em `site/`, React 19.2.6 e Vite 8.0.13.
- Entrega: [ESTUDO-IMPLEMENTACAO.md](ESTUDO-IMPLEMENTACAO.md), com aplicação das 15 skills, 22 itens priorizados, dependências, critérios de aceite, plano de design, curadoria, laboratório e animação. As propostas ainda não foram implementadas.
- Problemas confirmados por inspeção/reprodução das expressões: pausa do foco arredonda segundos para minutos (601 vira 660); meta aceita 140 caracteres, mas restauração rejeita mais de 90; treino de autonomia não conserva resposta ainda não registrada; gravação de módulos silencia falha de armazenamento; meta description anuncia três níveis apesar dos cinco atuais.
- Curadoria: estimativas genéricas e idioma inferido em resourceMeta precisam de identificação explícita e proveniência; não declarar as 342 referências individualmente verificadas.
- Infraestrutura de validação: build e validadores aprovados. CI de PR cobre Markdown/links, mas falta build/tipos/interface. Há package-lock, mas não tsconfig de validação no projeto. O build Vite não substitui checagem de tipos.
- Navegador desktop: início e módulo de APIs em escuro sem overflow horizontal, cinco níveis carregados; atalhos abriram com foco na busca e Escape retornou ao botão. Esta rodada não homologou celular, leitor de tela ou todos os estados dos temas.
- Correção de alcance do registro anterior: 44px foi assegurado nos controles de tema; não em todas as ações existentes. Ações do Continue daqui com 33px foram observadas no desktop. Isso é uma oportunidade de conforto, sem concluir automaticamente violação do mínimo WCAG AA de 24px.
- Furina: arte existente inspecionada visualmente; aparência preservada. Rive/Spine devem ser comparados em prova após preparar recortes, com condições de exportação/licença verificadas. Nenhum runtime adicionado.
- Python Playwright, agent-browser CLI e dotnet indisponíveis. O navegador autorizado permitiu a amostragem desktop; os exemplos C# não foram compilados neste estudo.
- Continuação recomendada: confiabilidade do armazenamento, cronômetro, rascunhos e regressões; depois backup, leitura/acessibilidade, curadoria e kits reproduzíveis. Preparação da arte pode avançar em paralelo, sem misturar migração de progresso e troca do renderer.

## Implementação autorizada — 03/10/2026

- Autorização: implementar as melhorias do estudo com as skills pertinentes. Nenhum site recriado.
- Entregas: storage validado com fallback entre rotas e avisos; foco em segundos e metas 140; rascunhos de treino; backup com prévia, escolha de conflitos e recuperação; links de módulos nativos e filtros URL; revisão atualizada; metadados honestos e tokens de novos componentes; recuperação de falhas de rota.
- Catálogo: 77 URLs têm seleção editorial explícita reaproveitada das trilhas; idioma e duração não são mais inferidos da URL/formato. Datas de verificação externa continuam desconhecidas. Catálogo completo permanece com 342 referências.
- CI: tipos React 19.3.0 fixados, tsconfig, 12 regressões, lock versionado e npm ci; build/validadores mantidos; URLs TS/JSON extraídas para a checagem de links; workflow específico .NET.
- Kits: ZIP reproduzível com API local, cinco casos Bruno, OpenAPI, servidor/cliente MCP 1.4.1 e recuperação lexical/extrativa com fonte. SDK oficial .NET 10.0.100 obtido para validar: builds sem erros, MCP real aprovado, cinco casos HTTP e cinco consultas de recuperação aprovados. Sem modelo generativo, autenticação de produção ou dados da XP.
- Offline: opt-in, cache do build completo somente deste site; atualização espera ação explícita e bloqueia recarga quando há gravação falha. Manifest incluído; instalação móvel não homologada.
- Furina: posição via translate3d, dica em portal, movimentos verticais por botão e prevenção de sobreposição com foco. Artes e articulações preservadas; rig final continua dependente dos recortes/artboard inexistentes.
- Browser local: ERR_BLOCKED_BY_CLIENT. A publicação será usada para a amostragem visual; não declarar teste móvel/assistivo completo.
- Pendências mantidas: rig profissional final da Furina, cobertura WCAG e dispositivo físico, revisão individual da curadoria e sincronização automática com backend. A22 é atendido parcialmente por transferência manual de backup, não por conta em nuvem.
- Detalhes e estado por item: seção de execução em ESTUDO-IMPLEMENTACAO.md.

## Publicação e verificação — 04/10/2026 UTC (03/10 em São Paulo)

- Implementação publicada no commit `c6c4cdd3fb34a15a1cc387653e5e76320db81600`; árvore remota idêntica à validada localmente. Deploy Pages, checagem de interface e workflow .NET aprovados.
- Checagem de conteúdo encontrou uma referência Bruno 404 no README novo. Corrigida para a introdução oficial de testes e ZIP regenerado; não foi excluído o erro da verificação.
- Navegador desktop público: tema Escuro conservado após recarga; foco pausado em 24:55 restaurado em 24:55 com a meta intacta; rascunho conservado ao avançar e voltar de etapa sem registrar tentativa; filtro HTTP/Português retornou quatro materiais e refletiu a seleção na URL; controles da dica da Furina responderam; cache offline concluiu preparação.
- Textos temporários usados nos testes foram esvaziados e foco reiniciado; nenhuma entrega ou tentativa foi registrada. Sem erros de aplicação observados; mensagens de erro pertenciam à extensão do navegador.
- Evidência visual desktop: `docs/evidencias/curva-aberta-escuro-20261004.jpg`. Offline foi preparado, mas não se simulou perda de rede; importação interativa e dispositivo físico permanecem fora desta amostragem. Importação e conflitos têm regressões automatizadas.

## Próxima troca de chat

## Blocos públicos — 07/10/2026

- Pedido confirmado: todos leem, adicionam, editam e apagam; sem login nem histórico; 10.000 caracteres por bloco. Projeto Supabase dedicado Curva Aberta criado na Hills808's Org, região São Paulo, custo de criação informado US$ 0/mês.
- Backend: 59 blocos fixos, RLS, leitura anônima e UPDATE somente de content. Sem INSERT/DELETE de linhas ou edição de revision/escopo. Trigger invoker exige revisão esperada e intervalo mínimo de 3 segundos por bloco. Não há autoria ou cópia histórica de conteúdo; revision é contador técnico de concorrência. Backups operacionais do provedor não são controlados pela aplicação.
- Interface: bloco por etapa nos módulos/laboratório; publicação explícita, contador Unicode, confirmação de exclusão, comparação de conflito que preserva rascunho; atualização de leitura em 20s fora da edição. Não entra no backup pessoal nem no cache offline; precisa de internet. Rascunho ainda não publicado deve ser copiado antes de sair de etapa.
- Validações: tipos, build, 12 regressões existentes e limite Unicode local aprovados. SQL sob role anon comprovou 10.000 aceitos, 10.001 rejeitados, cooldown, conflito e proibição de novos escopos/revisão manual; testes transacionais revertidos. Advisors security sem alertas.
- Depuração: teste HTTP de cooldown não é confiável com a latência deste ambiente, pois as requisições podem superar 3s. Cooldown validado atomicamente no banco; API testa publicação/leitura/conflito separadamente. Não confundir falha de timing no teste com falha de proteção.
- Referências: backend/README.md e backend/shared-notes.sql. Chave no frontend é apenas publicável; nenhuma service_role/secret foi utilizada. Limitação deliberada: qualquer pessoa pode vandalizar; cooldown limita frequência, não é moderação nem proteção completa contra bots.
- Publicação: commit c4abdea, Pages e validação de interface aprovados. Navegador publicou uma nota sem login e outra aba leu o mesmo texto; fixture apagada condicionalmente depois. API real validou limite 10.000, leitura, conflito e limpeza; os 59 blocos foram deixados vazios. Evidência em docs/evidencias/curva-aberta-anotacoes-20261007.jpg.
- Checagem geral de links: duas ocorrências de HTTP 403 na referência antiga Khan Academy em DESIGN.md e DESIGN-STUDENT.md. Não relacionadas ao bloco; não foram ocultadas nem excluídas da checagem. Homologação mobile/assistiva e teste extenso de concorrência continuam pendentes.
- Ajuste posterior de 07/10: limite aumentado para 30.000 caracteres por bloco, na interface e constraint Postgres, sem apagar conteúdo. Script inicial mantém o limite histórico de 10.000; executar notes-limit-30000.sql após shared-notes.sql em uma instalação nova. Testes atualizados para 30.000/30.001.

Ler este registro, conferir `git status`, `git log` e os arquivos atuais antes de editar. Atualizar aqui mudanças, validações e pendências. As referências atuais e o código prevalecem sobre relatos de pedidos ou implementações antigas.

- Ajuste de 09/10/2026: limite ampliado para 50.000 caracteres por bloco na interface e no Postgres, preservando conteúdo, permissões e revisão. Em instalação nova, aplicar shared-notes.sql e depois notes-limit-50000.sql (substitui a ampliação intermediária para 30.000). Validação local e transacional das fronteiras 50.000/50.001; publicação no GitHub Pages.


## Indisponibilidade das anotações — 26/10/2026

- Diagnóstico confirmado: projeto Supabase mfpfqzduzywmfmekbiho em INACTIVE; endpoint público das notas retornou HTTP 503. Código atual ainda usa o endpoint correto e limite de 50.000.
- Pausa automática por baixa atividade é hipótese compatível com o plano gratuito (documentação: https://supabase.com/docs/guides/platform/free-project-pausing); motivo individual da pausa não confirmado pelos logs disponíveis.
- Reativação solicitada pelo conector restore_project, aceita com sucesso. Estado posterior COMING_UP; chamadas durante a inicialização retornaram HTTP 521 e SQL temporariamente indisponível. Advisors de segurança sem alertas.
- Nenhuma nota, chave, permissão ou schema foi alterado. Sem upgrade pago e sem tarefas periódicas criadas. Pendente confirmar ACTIVE_HEALTHY, leitura anônima e limite do banco após terminar a inicialização. A interface informa erro genérico de carregamento quando o serviço está indisponível.


## Migração Cloudflare autorizada — 26/10/2026

- Usuário autorizou aplicar Workers + D1 para as anotações. Backend preparado em backend/cloudflare, com Wrangler 4.153.0 fixado e lockfile; 59 blocos, 50.000 caracteres Unicode, revisão e cooldown atômicos, texto simples, exclusão por conteúdo vazio, CORS e limite de corpo. Sem contas temporárias e sem recursos pagos criados.
- Frontend preparado para uma configuração única em site/src/notes-config.json. Continua apontando para Supabase até homologar e transferir os dados. Mensagens de indisponibilidade agora são legíveis e preservam o editor. Nenhum failover automático entre bancos.
- Supabase recuperado: ACTIVE_HEALTHY. Leitura pública dos 59 blocos e constraint de 50.000 confirmadas. Exportação de preparação obtida; arquivo temporário em backend/cloudflare/migration-data/notes.json, ignorado pelo Git, não é histórico do produto. Reexportar após congelar a origem na troca final. Não houve bloqueio de gravação na origem nesta etapa.
- Transferência implementada com validação exata dos escopos, conteúdo, revisões e timestamps; importação parametrizada no D1 apenas sobre linhas ainda vazias e retomada segura; verificação antes de ativar o frontend. Procedimento completo em backend/cloudflare/README.md.
- Validações: cinco testes backend com SQLite real (Unicode, corpos grandes, conflito simultâneo, cooldown, exclusão, manutenção, integridade da transferência); tipos, 12 regressões do site, testes de indisponibilidade e build aprovados. Migração no D1 local e empacotamento Wrangler dry-run aprovados. Servidor Wrangler dev falhou neste ambiente com uv_interface_addresses; não declarar teste HTTP local ou homologação D1 remoto concluídos.
- Bloqueio concreto: nenhuma credencial Cloudflare disponível no CLI; dashboard aberto exibiu login e busca de plugins não encontrou conector Cloudflare. Faltam autenticar conta permanente, criar D1, publicar Worker, congelar origem apenas durante a transferência, importar/verificar, habilitar destino e publicar a configuração final. Banco antigo não foi apagado e configuração final não foi antecipada.


### Continuação da autorização Cloudflare

- Usuário confirmou login no navegador próprio. O navegador remoto não compartilha essa sessão. Tentativas anteriores de login Google chegaram à confirmação em duas etapas, mas o retorno Cloudflare falhou; login por senha no painel retornou 403. Não atribuir esses erros a senha incorreta sem evidência.
- Tentado fluxo oficial Wrangler login --device com escopos account:read, user:read, workers_scripts:write e d1:write. Usuário informou que aprovou. Ao recuperar o processo de autorização, ferramenta retornou bloqueio de política de rede para o painel autenticado da Cloudflare na porta 443 (HTTPS). Verificação posterior whoami confirmou ausência de autenticação. Não contornar esse bloqueio por rotas, proxies ou outros ambientes.
- Nenhum recurso Cloudflare criado e nenhuma mudança na fonte ativa das notas. Migração continua preparada no commit 164550f; publicação e CI de interface desse commit aprovadas. Checagem geral de conteúdo continua falhando; causa desta última execução não reanalisada (há registro anterior de links Khan 403). Conclusão depende de um meio de publicação autorizado com acesso Cloudflare disponível.

## Recursos Cloudflare criados — 26/10/2026 (São Paulo)

- Sessão Chrome local acessível e conta permanente confirmada. Account ID: `612a33520282207ecfa09c67e97953df`.
- D1 `curva-aberta-notes` criado no plano Free. UUID: `7f022186-4c83-4512-846b-f10120047eb5`. Estrutura de `0001_shared_notes.sql` aplicada pelo console D1; consulta remota confirmou 59 blocos, conteúdo total 0 e soma de revisões 0. A transferência ainda não ocorreu.
- UUID configurado no Wrangler no commit `7db3c2610b26f977e7380852a98cd1fa19112947`. `WRITES_ENABLED` permanece `false` no arquivo.
- Worker `curva-aberta-notes` criado pelo dashboard em `https://curva-aberta-notes.henrique-2013ale.workers.dev`. Atenção: o código publicado ainda é o template Hello World (versão inicial 9b9107b8), sem binding D1 e sem homologação da API. Não usar esse endpoint no frontend ainda.
- Editor de código do dashboard permaneceu em carregamento, inclusive após uma recarga. Quadro do editor em quick-edit-workers.devprod.cloudflare.dev também permaneceu vazio. Não houve edição/publicação do backend pronto.
- Alternativa preparada: integração oficial Cloudflare Workers and Pages com GitHub. Página Install & Authorize aberta no Chrome, opção Only select repositories com SOMENTE `Hills808/base-conhecimento-desenvolvimento` selecionado. Aplicativo ainda NÃO instalado/autorizado. A página solicita leitura de metadados e leitura/escrita de administration, checks, code, deployments e pull requests; requer confirmação explícita para esse novo acesso persistente.
- Próximo passo após autorização: concluir integração e configurar branch main, diretório raiz `backend/cloudflare`, instalação `npm ci`, build/teste `npm test`, deploy `npx wrangler deploy`. Verificar bindings/variáveis efetivamente publicados e `/health` pronto com escritas desativadas antes de congelar a origem.
- Consulta somente leitura no Supabase confirmou 59 blocos, um preenchido, 19.085 caracteres e revisão máxima 53. Não é snapshot final: reexportar depois do congelamento. Nenhum conteúdo foi exibido nessa consulta.
- Origem NÃO congelada, frontend continua Supabase, nenhuma nota transferida/apagada. Não criar outro banco ou Worker ao retomar. Nenhuma chave Cloudflare criada e nenhuma configuração de segurança do navegador alterada.
- CLI local: clone GitHub falhou com `getaddrinfo() thread failed to start`; não foi usado para contornar o bloqueio de rede registrado anteriormente. Recursos foram criados pela sessão Chrome explicitamente autorizada.

## Backend Cloudflare publicado — 26/10/2026 (São Paulo)

- Integração Cloudflare–GitHub encontrada já conectada ao repositório correto, branch main. Nenhuma nova permissão foi concedida nesta retomada.
- Configurado diretório raiz `backend/cloudflare`, build `npm test`, instalação automática `npm clean-install` pelo lockfile e deploy `npx wrangler deploy`.
- Publicação do commit `6151eee0e3cf65100b7b51bf1a3098357467cf31` concluída no build Cloudflare `b8cdb418-ba19-4fa9-b3cc-4b89e6c5f6c8`. Cinco testes backend aprovados. Worker deixou o template Hello World.
- `https://curva-aberta-notes.henrique-2013ale.workers.dev/health` observado no Chrome: `{"ready":true,"writesEnabled":false}`. Dashboard confirmou binding DB ao D1 UUID `7f022186-4c83-4512-846b-f10120047eb5`, ALLOWED_ORIGIN correto e logs desativados.
- Origem ainda sem congelamento e frontend ainda Supabase. Transferência e homologação de escrita remota pendentes.
- Verificação seguinte: comando de deploy temporariamente acrescenta `wrangler d1 execute` com SELECT count(*) para confirmar acesso administrativo do token de build ao D1 antes da transferência. Nenhum conteúdo de nota é impresso. Restaurar o comando de deploy padrão após essa verificação/migração.

## Migração concluída — 26/10/2026 (São Paulo)

Estado atual: Anotações compartilhadas publicadas no Cloudflare Workers + D1 e frontend GitHub Pages atualizado. Recursos existentes reutilizados; nenhum banco/Worker duplicado. Acesso público sem login, 59 blocos fixos, 50.000 pontos de código Unicode e sem histórico/autoria na aplicação preservados.

### Transferência e ativação

- Origem congelada por `revoke update(content) on public.shared_study_notes from anon` somente depois de confirmar saúde do destino e acesso administrativo D1. Consulta posterior confirmou `anon_can_update: false`. Leitura pública e notas originais preservadas.
- Exportação final executada após o congelamento. SHA-256 da exportação: `b92f5ee625aa4ae78aa97f980612c69b6dc8b87ed3b48986c6ab1721b0077da7`.
- Build de transferência `577cf47f-2f66-406a-bae9-c1db41ce4ce7`: script existente `transfer.mjs` exportou os 59 blocos, importou via API D1 com parâmetros e validou integralmente conteúdo, revisão e timestamp. Escritas do Worker continuaram desativadas durante essa etapa.
- `WRITES_ENABLED: "true"` publicado no commit `7a981a33aa64a12222b30ca738ea64c56f8298ce`. `/health` observado com `ready: true` e `writesEnabled: true`.
- Configuração do frontend trocada no commit `3b2516304363cefd312fa0e9ecfb071e5a6befd5`: provider cloudflare, endpoint Workers e chave vazia.
- Endpoint ativo: `https://curva-aberta-notes.henrique-2013ale.workers.dev/rest/v1/shared_study_notes`. Binding DB e UUID `7f022186-4c83-4512-846b-f10120047eb5` confirmados no deploy.
- Fonte Supabase permanece sem UPDATE público, com os 59 blocos e 19.085 caracteres preservados. Não reabilitar a origem como rollback simples: novas edições no D1 exigem sincronização de volta antes de qualquer reversão.

### Validação concluída

- Cinco testes backend com SQLite real aprovados nos builds Cloudflare.
- Homologação remota no build `924d0fd0-cfae-4725-a80b-869e56b33cb9`: leitura/edição/exclusão anônimas; dois clientes; duas escritas simultâneas com um sucesso e um HTTP 409; revisão antiga rejeitada; 50.000 emojis aceitos e lidos integralmente; 50.001 rejeitados; preflight e origem indevida conferidos.
- Script explícito `backend/cloudflare/remote-smoke.mjs` adicionado no commit `7346fc20905cad2315c578c9e36323bb3f72c226`. Exige opt-in, endpoint exato, snapshot de 59 blocos e uma fixture originalmente vazia. Restauração parametrizada exige coincidência de conteúdo, revisão e timestamp da última escrita de teste, evitando sobrescrever edição de visitante.
- Após o teste remoto, fixture restaurada incluindo revisão/data e nova comparação exata dos 59 blocos aprovada. `transfer.mjs activate` validou saúde e configuração. Snapshot da homologação apagado no ambiente efêmero do build; nenhum snapshot foi versionado.
- GitHub Actions: `Publicar Curva Aberta #82`, execução `40440145691`, concluída com sucesso; tipos, testes e build incluídos no workflow Pages. `Validar estudo e interface #13`, execução `40440145757`, concluída com sucesso no mesmo commit do frontend.
- Navegador no site publicado: bloco mod-0-0 inicialmente vazio recebeu uma anotação descartável; segunda aba com edição antiga recebeu conflito e manteve integralmente seu rascunho; exclusão da fixture foi vista pela segunda aba. Nenhuma anotação real foi editada.
- Após o teste de interface, mod-0-0 voltou a conteúdo vazio, revisão original 5 e timestamp original `2026-10-07T18:37:06.749653+00:00` por UPDATE condicional sobre revisão 7 e timestamp exato da exclusão de teste. Consulta D1 retornou a linha restaurada. Conferência final D1: 59 blocos, um preenchido, 19.085 caracteres, revisão máxima 53.
- Advisors de segurança Supabase sem alertas após o congelamento.
- Comando de deploy Cloudflare restaurado e salvamento confirmado: somente `npx wrangler deploy`; build continua `npm test`. Não há transferência, limpeza ou teste remoto automático em pushes futuros. O primeiro comando longo de homologação não foi salvo pelo painel; comando compacto foi salvo e executado com sucesso. Nenhuma política de segurança foi contornada.

### Pendências e limites

- Migração sem bloqueio pendente. Abas antigas devem recarregar o frontend; não reabrir escritas no Supabase.
- `Validar conteúdo #145`, execução `40440145629`, falhou na checagem de links, separada da publicação: Cervantes `https://cvc.cervantes.es/ensenanza/actividades_ave/` retornou 404; ETS `https://www.ets.org/toefl/test-takers/ibt/about.html` retornou erro de protocolo HTTP/2. Há duas ocorrências de cada referência, em guia de idiomas e catálogo. Não foram ocultadas nem alteradas nesta migração; Markdown passou.
- Não foi realizada homologação em celular físico ou leitor de tela. Permanecem os limites do plano Free e a possibilidade deliberada de qualquer visitante editar/apagar texto público. A aplicação não tem histórico; backups operacionais D1 Time Travel são do provedor.


## Laboratório de autonomia — 30/10/2026 (São Paulo)

- Pedido: consolidar capacidade de construir, testar e explicar C#/.NET e APIs sem pular etapas. Novo percurso independente em ?laboratorio=autonomia, sem mudar IDs nem progresso dos módulos/laboratório MCP. Sem promessas de cargo, prazos profissionais ou dados pessoais no conteúdo público.
- Oito etapas: prever execução, condições e limites, funções/coleções, HTTP/Bruno, API pequena, testes/depuração, decisões de organização e demanda ponta a ponta. Conteúdo próprio com ideia, exemplo resolvido, prática guiada, variação sem copiar, perguntas de defesa, pista e critérios observáveis. Uma entrega por vez; leitura de futuras etapas é permitida, registro de prática exige pré-requisitos.
- Presença de previsão, evidência e explicação (40 caracteres mínimos), ajuda declarada e autoavaliação permitem registrar conclusão. Isso NÃO corrige conteúdo nem comprova competência automaticamente. Ajuda de IA/pessoa/pista requer explicação da reconstrução independente. Perguntas e revisão humana incentivadas.
- Recuperações em 1, 3, 7, 14 e 30 dias, sem antecipação por clique. Revisões vencidas bloqueiam novas práticas posteriores até reconstrução e explicação com critérios marcados. Confiança declarada de 1 a 5 não funciona como nota nem bloqueio.
- Progresso privado local em curva-aberta-autonomy-v1, rascunhos salvos via fallback existente, Continue daqui/fila de revisões/foco/atalhos/backup integrados. Campos não vão ao D1, Supabase ou notas públicas; migração concluída das notas não foi alterada. Exportação/importação preserva registros atuais por padrão e aceita backups antigos sem a nova seção.
- Visual mantém DM Sans/Fraunces e tokens study existentes nos temas claro/escuro; navegação por teclado, foco, campos rotulados, controles 44px, layout móvel em CSS. Animações/artes Furina preservadas.
- Fontes oficiais abertas em 30/10: introdução C# e API mínima .NET 10 Microsoft Learn, testes C# xUnit Microsoft Learn e visão HTTP MDN em português. Documentação textual gratuita; duração desconhecida e certificado não se aplica; sessões de 25 min são estimativa editorial de prática. URLs/metadados/uso em site/src/data/autonomy.json.
- Validações locais: tipos/build/validadores existentes, 16 regressões (4 novas sobre sequência, revisão, ajuda, backup e armazenamento bloqueado) e limite das notas aprovados. Render SSR de link direto à etapa 8 sem progresso confirmou prática bloqueada. Python Playwright indisponível; validação no navegador publicado será registrada após deploy. Exemplos C# desta nova trilha ainda não compilados neste ambiente.

- Publicação inicial do laboratório: 2f3575fff76541db92a9a4ab625ad20d844ab17a. Pages 41151545620 e interface 41151545735 aprovados. Checagem geral de conteúdo falhou; causa desta execução ainda não reanalisada, com pendências anteriores de links externos já registradas.
- Navegador desktop no site publicado: rota direta carregou; três evidências + critérios habilitaram conclusão; conclusão agendou revisão e liberou etapa seguinte; recarga manteve estado; etapa 8 continuou bloqueada por pré-requisitos. Escuro aplicado e sem overflow horizontal no viewport observado. Reabertura zerou critérios; campos da fixture foram esvaziados pela interface e Continue daqui voltou a 0/8. Nenhuma nota pública foi escrita. Não homologados celular físico, leitor de tela ou revisão com relógio real avançado (regressão de datas cobre essa regra).
- Ajustes finais de texto: nota do Continue daqui esclarece sequência específica da autonomia; mensagem da última etapa encerra o percurso sem anunciar uma etapa inexistente.

## Análise de formação e experiência — 30/10/2026 (São Paulo)

- Pedido atual: usuário rejeitou a confusão visual e a superficialidade/genérico do ensino e solicitou análise e arquitetura completa, personalizada para aprender, construir e explicar com autonomia. Esta rodada entrega especificação, sem alterar/publicar a interface ou mudar regras de progresso.
- Documento: `docs/ARQUITETURA-FORMACAO.md`. Contém auditoria priorizada, objetivo profissional observável, diagnóstico prático, projeto fictício contínuo, 45 missões propostas em dez fases, aula de referência completa, rubricas, desenho de navegação e telas, modelo editorial/técnico, compatibilidade e sequência de implementação.
- Achados: três percursos concorrentes; Continue daqui abaixo da primeira tela (y=1290 em viewport desktop 1363×936); oito etapas de autonomia comprimem assuntos demais; formulários verificam presença, não compreensão; revisão vencida bloqueia todos os sucessores; mapa móvel antecede o conteúdo. Amostragem visual em claro e inspeção do código; sem homologação física mobile/assistiva nesta rodada.
- Proposta: uma formação principal, com destinos Hoje/Formação/Meu projeto/Biblioteca; autonomia como método transversal; MCP como aprofundamento conectado; projeto Mesa de atendimento com dados fictícios. HTTP cedo, fundamentos C# graduais, API, dados, testes, operação, colaboração e IA aplicada. Sem atribuir nível atual por currículo ou prometer cargo/prazo.
- Revisões propostas: recuperação focal e sugestão adaptável, sem bloquear por atraso de calendário. Avaliação separa resposta determinística, execução local declarada, autoavaliação e revisão humana. Não usar caracteres digitados como evidência de domínio.
- Preservar stack, marca, temas, Furina sem IA, kits, IDs, progresso legado, backup e notas públicas Cloudflare/D1 de 50.000 caracteres. Respostas pessoais continuam privadas. Nenhuma alteração de backend necessária ao estudo.
- Referências abertas: IES/WWC sobre organização do estudo e Microsoft Learn introdutório C#. Princípios sustentados pelas fontes; currículo e UI são propostas autorais. Não revalidada toda a biblioteca nem compilado o exemplo novo.
- Próxima implementação proposta: piloto com Hoje, modelo de missão, diagnóstico, C01–C03 e HTTP; observar uso/entendimento antes de expandir as demais missões. Aulas restantes estão especificadas, não escritas nem publicadas. Documentos preparados localmente; sem commit/push nesta rodada.

## Primeiro conjunto da formação — 30/10/2026 (São Paulo)

- Implementação autorizada após aprovação da arquitetura. Página inicial agora Hoje, com uma retomada principal; navegação Hoje/Formação/Meu projeto/Biblioteca. Catálogo e filtros preservados, inclusive URLs anteriores de filtros; links de módulos, MCP e autonomia anterior mantidos. Registros anteriores acessíveis em Meu projeto.
- Quatro práticas completas: C01 valores/atribuição, C02 entrada/conversão, C03 condições/fronteiras, H01 HTTP/JSON/ausência. Explicação por trecho, previsão com feedback específico, prática guiada, falha intencional, pista, variação, resultados esperados e defesa. Mapa distingue conteúdo disponível das fases futuras planejadas. Diagnóstico de quatro situações sugere lacuna e nunca conclui missão.
- Respostas objetivas são conferidas no site. Execução local e explicação são autoavaliações explícitas. Nota pessoal é opcional; sem mínimo de caracteres. Revisão sugerida em uma semana não bloqueia outras práticas. Refazer exige iniciar uma tentativa nova com respostas/critérios zerados, preservando a entrega anterior. O laboratório legado continua com suas regras anteriores, sem migração destrutiva.
- Novo progresso curva-aberta-formation-v1 incluído no backup e conflitos; chaves e registros antigos preservados. Notas pessoais não são enviadas ao backend público. Cloudflare/D1 e limite 50.000 intactos. Furina e temas preservados.
- Kit H01 em site/public/formacao/mesa-http.zip: Python 3 sem dependências externas, servidor apenas em loopback, dois registros sintéticos, 404 e 405, verificador e instruções. Quatro casos HTTP reais aprovados; parada do servidor demonstrou falha de conexão sem status recebido.
- Exemplos C# compilados e executados com SDK .NET 10.0.100 oficial: saídas C01, conversão válida/inválida/vazia/negativa C02 e cinco fronteiras C03 aprovadas. Script site/scripts/test-formation-examples.mjs e workflow formation.yml verificam exemplos e kit em futuras mudanças.
- Validação local: typecheck, 20 regressões (4 novas sobre diagnóstico, conclusão, backup/conflitos e fallback), limite Unicode de notas, validadores e build aprovados. Publicação e verificação visual ainda serão registradas após deploy. Esta rodada não entrega as outras 41 missões nem migra automaticamente competência antiga.

### Publicação e conferência — 31/10/2026 (São Paulo)

- Primeiro conjunto publicado no commit 70ac2dece26ac59702d871bb1c0ae8915a6eea54. Pages 41176244417, interface 41176244366 e primeiras práticas 41176244448 aprovados; este último recompila os três exemplos C# e testa o kit HTTP em CI.
- Navegador público desktop: Hoje coloca a prática principal na primeira tela; C01 mostrou feedback específico para resposta errada e correta; tentativa de conclusão sem critérios não registrou entrega; passo Explicar e rascunho sobreviveram à recarga. Texto descartável foi apagado pela interface, sem marcar conclusão ou escrever nas notas públicas. Tema escuro aplicado, leitura e ausência de overflow horizontal conferidas no viewport observado. Celular físico e leitor de tela ainda não homologados.
- Ajuste da revisão: diagnóstico passa a incluir o código necessário à primeira pergunta, em vez de depender do exemplo em outra tela. Tipos, 20 regressões e build passaram novamente.
- Validação de conteúdo: Markdown aprovado; checagem de links falhou por referências existentes (Cervantes 404, ETS protocolo HTTP/2, Khan 403, painel Cloudflare 403 e raiz do Worker 404). A raiz não é a rota da API; este resultado não indica indisponibilidade das notas. Nenhum erro foi suprimido ou contornado; revisão do acervo continua pendente.

## Formação para leitura e autonomia — 06/11/2026

- Pedido: reimaginar a formação para fortalecer fundamentos, leitura de código alheio, construção independente, explicação e arquitetura progressiva.
- Especificação: `docs/FORMACAO-LEITURA-E-AUTONOMIA.md`, revisando o plano anterior com 12 etapas e 60 unidades editoriais propostas. O núcleo mantém C#/.NET e Mesa de atendimento; transferências usam outro projeto fictício.
- Auditoria de código: quatro práticas implementadas; explicações antecedem a previsão e já revelam resultados; C02 concentra vários conceitos novos; conclusão confere duas respostas e checks; revisão reutiliza questões. A navegação principal já existe e deve ser preservada.
- Proposta: exemplo resolvido A, previsão em código B, execução/investigação, modificação, construção/defesa e recuperação em variante C. Ler, construir, investigar, explicar e transferir têm evidências distintas. Calendário vencido não bloqueia estudo, ajuda não recebe punição e autorrelato não equivale a competência automaticamente verificada.
- Fontes originais abertas: Raspberry Pi Foundation/PRIMM, Learning Scientists, estudo Anthropic sobre formação de habilidades, Microsoft Learn C# partes 1–6 e arquitetura, MDN HTTP, Pro Git e introdução EF Core. Limites das fontes e metadados não verificados registrados no documento.
- Entrega desta rodada: arquitetura pedagógica/técnica, inventário curricular, aula de referência, estados de evidência, preservação de progresso e critérios de aceite. Integridade dos 60 IDs e 12 etapas conferida. Não representa implementação das 60 aulas, compilação do exemplo novo, teste visual ou publicação de uma nova formação. Interface, notas, anexos e D1 não foram alterados nesta especificação.


## 06/11/2026 — Interface para leitura e raciocínio

- Formação agora apresenta código numerado, previsão com código visível, explicação sob demanda e quatro passos explícitos: ler, prever, executar/modificar e explicar.
- C01 inclui rastreamento ilustrado das quatro instruções, com valores e saída acumulada. Não é um interpretador C#; execução real permanece no ambiente local.
- Mapa distingue as quatro práticas disponíveis das etapas planejadas. As 60 unidades planejadas ainda não estão implementadas.
- Progresso e identificadores permanecem compatíveis; backend, D1 e anexos não foram alterados.
- Publicação condicionada aos checks do workflow Pages (tipagem, testes e build). Conferir resultado no GitHub Actions para o commit desta alteração.


## 06/11/2026 — Começo para quem nunca programou

- Sete aulas introdutórias em `?visao=formacao&inicio=1`: programa/saída, símbolos, ordem, texto/número, variável, atribuição e execução local. Entradas visíveis em Hoje, Formação e ajuda das missões.
- Seis aulas conceituais com exemplo resolvido, tentativa orientada, feedback por alternativa, pista, erro comum e transferência com solução recolhida. Sétima explica editor, terminal, SDK, projeto, compilação e erros de preparação.
- Não há execução C# no navegador nem certificação automática. Respostas introdutórias são transitórias e isso está explícito; URL mantém a aula escolhida. Progresso anterior e notas públicas preservados.
- Fontes Microsoft Learn primeiro código/variáveis e download SDK .NET 10 abertas em 06/11/2026. Textos em português gratuitos, duração/certificado não confirmados.
- Validador existente ampliado para compilar os seis exemplos reais e comparar saída publicada com execução .NET. Workflow ampliado para mudanças no novo conteúdo. Consultar Actions deste commit para resultado; inspeção visual permanece pendente.

## 26/11/2026 — Primeiros passos e decisões em C#

- Hoje destaca a aula recomendada. Formação usa duas unidades recolhíveis com progresso por prática. A preparação do ambiente faz parte de Começar do zero. Práticas anteriores de C# e HTTP estão na mesma trilha, em Práticas extras.
- Cada aula guiada tem Entender, Praticar e Explicar. Pistas graduais, glossário e solução aparecem ao abrir a ajuda. A Atkinson Hyperlegible Next é servida pelo próprio site e tem licença SIL OFL em `site/public/fontes/`.
- Decisões e dados acrescenta seis aulas antes da prática do classificador: comparações, if/else, leitura de texto, TryParse, operadores lógicos e fronteiras. Os exemplos com valores alternativos ilustram o caminho pelo código e informam a saída esperada.
- O progresso salva a parte da aula, a resposta conferida e a anotação. Minha explicação entra na cópia de estudo e aparece em Meu projeto. O registro reconhece a prática declarada e a resposta objetiva conferida onde ela existe.
- Referências verificadas, critérios de interface e fontes do conteúdo estão em [Referências para a experiência de estudo](docs/FORMACAO-REFERENCIAS-DE-DESIGN.md). O mapa editorial continua com as próximas unidades de repetição e coleções.
- Verificação antes da publicação no [GitHub Actions](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/45914079111): tipos, testes e build aprovados. Exemplos C# compilados em .NET 10 com saídas e variações conferidas, inclusive os seis casos do classificador. Chromium em 1280, 390 e 320 px conferiu foco de teclado, fontes, tema escuro, abertura de ajuda, persistência após recarga e retomada. As larguras menores foram simuladas no navegador.

## Visual da formação

- Navegação principal fica acessível em uma linha própria no celular. Tema, atalhos, cópia de estudo e opção de mostrar a Furina ficam em controles identificados.
- Hoje reúne a retomada e uma prévia com o código da aula e a saída esperada sob demanda. Entender aproxima explicação e exemplo em telas largas. Código C# usa a mesma apresentação numerada nas aulas e práticas.
- Formação destaca a próxima aula e o progresso da trilha. Meu projeto leva à prática final e reúne explicações salvas. Biblioteca organiza os temas em linhas com busca e filtros.
- Referências oficiais de Exercism, Scrimba e W3C reunidas no [registro de design](docs/FORMACAO-REFERENCIAS-DE-DESIGN.md).
- A prévia passou por tipos, testes, build e [conferência no Chromium](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/45916248430). Foram testadas larguras de 320, 390 e 1280 px, retomada de aula, abertura de saída e dicas, navegação pelo teclado, tema escuro, busca de material e leitura de código com quebra de linha.

## Identidade visual do Curva Aberta

- A marca reúne a curva aberta em menta, o ponto claro e a base em verde-petróleo. Cabeçalho, rodapé, favicon e versão instalável usam o mesmo símbolo com dimensões próprias.
- `site/src/brand.css` concentra as cores dos temas claro e escuro, dos controles e da leitura de código. A tipografia usa Atkinson Hyperlegible Next.
- A aplicação da identidade abrange o site, os exemplos de código e os ícones do aplicativo. As cores dos estados de erro e alerta continuam com papéis próprios.
- A [prévia](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/45917779356) passou em tipos, testes, build e Chromium. Foram conferidos o símbolo nos tamanhos de 32, 96, 192 e 512 px, os temas, o contraste da ação principal e do código, as larguras de 320 a 1280 px e a retomada da aula.

## 27/11/2026 — Ler um programa desconhecido e investigar um defeito

As 14 aulas existentes ganharam uma oficina cada. A unidade Repetições e coleções acrescenta cinco aulas com oficinas, de U11 a U15. A primeira aula começa com uma mensagem editável em um painel simulado. A última pede um relatório das categorias de atendimento, com testes de fila vazia, item único, categoria repetida e entrada ignorada. Métodos, objetos e arquitetura continuam no mapa editorial.

Em Entender, o estudante acompanha o exemplo por linha e observa como os valores mudam. Em Praticar, responde à questão guiada, depois lê outro programa e escreve sua previsão sem alternativas. O retorno identifica um equívoco frequente ou a primeira linha da saída em que há diferença. Em Explicar, há um desafio de construção ou transferência e uma oficina opcional com código defeituoso, rascunho editável, casos de teste, arquivo C# para executar e correção comentada. As soluções ficam recolhidas.

Abrir uma aula, assistir ao vídeo ou navegar entre as partes mantém a recomendação inicial para quem só está explorando. Respostas e rascunhos permitem retomar o trabalho. Novos registros exigem uma previsão correta conferida, a questão guiada quando aplicável e a ação explícita do estudante. O registro inclui autoavaliação de execução e explicação. Datas e evidências de versões anteriores continuam válidas. A cópia de estudo inclui o código editado e as previsões.

As 19 aulas apontam para oito gravações. Cada indicação informa o objetivo de observação, a atividade após o vídeo, o autor e a duração da aula ou do trecho. Fontes originais consultadas em 27/11/2026. Páginas públicas do YouTube devolveram metadados de reprodução, título, autoria e duração. A indicação de legenda automática em português descreve a faixa oferecida pelo player. A reprodução integral das gravações e a qualidade das legendas ficam fora dessa conferência. O site usa os vídeos públicos, sem vincular certificado ao exercício.

| Canal e gravação | Uso nas aulas |
| --- | --- |
| [Gustavo Guanabara, Introdução a Algoritmos](https://www.youtube.com/watch?v=8mei6uVttho) | Primeiro contato com instruções; áudio brasileiro e legenda em português. |
| [Victor Lima, Curso de C#](https://www.youtube.com/watch?v=PKMm-cHe56g) | Primeira mensagem e conceito de variável. |
| [Fredi, C# e .NET para iniciantes](https://www.youtube.com/watch?v=oTivhgjbhIg) | Expressões, texto, números, execução, comparação, entrada e arrays. A instalação na trilha usa o SDK .NET 10. |
| [CFBCursos, Condicional IF-ELSE](https://www.youtube.com/watch?v=Ojm98Gg1rVw) | Caminhos de uma decisão. |
| [André Baltieri, Parse e TryParse](https://www.youtube.com/watch?v=q5TJF2djT58) | Capítulo público sobre conversão. |
| [Código com o Lopes, Decisões e validação de entrada](https://www.youtube.com/watch?v=oGdRW18rr8w) | Combinar condições, testar fronteiras e planejar casos de teste. |
| [Código com o Lopes, Laços em C#](https://www.youtube.com/watch?v=l1yo7MDcOYs) | Limite do for e parada do while. |
| [Oliver Tech, Listas e loops em C#](https://www.youtube.com/watch?v=pyeejgU7kTc) | Acompanhar um subtotal, adicionar itens e consultar Count. |

As explicações e as oficinas são autorais. A sequência de leitura, previsão, investigação e modificação segue a [pedagogia da Raspberry Pi Foundation](https://www.raspberrypi.org/teach/pedagogy). A consulta técnica prioriza o material em português sobre [arrays e foreach](https://learn.microsoft.com/pt-br/training/modules/csharp-arrays/), [repetições](https://learn.microsoft.com/pt-br/dotnet/csharp/language-reference/statements/iteration-statements), [listas](https://learn.microsoft.com/pt-br/dotnet/api/system.collections.generic.list-1?view=net-10.0) e [execução de um arquivo no .NET 10](https://learn.microsoft.com/pt-br/dotnet/core/tools/dotnet-run).

O teste de exemplos da formação compila o C# e compara as saídas, inclusive as dos programas defeituosos e corrigidos. Testes de progresso cobrem visitas, rascunhos, previsões, compatibilidade e cópia de estudo. Em DOM simulado foram exercitadas as três partes das 19 aulas, o ciclo de abrir e recolher o vídeo, o painel da biblioteca, o registro e o conteúdo do arquivo de correção baixado. O desempenho pedagógico com estudantes reais continua por avaliar.

## 27/11/2026 — Do primeiro GET à documentação de uma API

[APIs na prática](https://hills808.github.io/base-conhecimento-desenvolvimento/?laboratorio=apis) abre pelo laboratório de MCP ou pelos atalhos do site. As três partes trabalham com os mesmos quatro chamados fictícios. A primeira pede uma previsão antes de simular a consulta. A segunda acompanha um valor da URL até o C# e propõe implementar um novo filtro. A terceira ensina a escrever um contrato para quem integra a API e a sustentar uma decisão em uma spike.

Os exemplos executáveis, o contrato OpenAPI 3.0.3 e o caderno em Markdown estão em `site/public/lab/api/` e `site/src/data/apiExamples.ts`. A leitura e a simulação funcionam no navegador. Para criar a API, a oficina usa um arquivo C# com o SDK .NET 10. Os links das aulas demonstrativas em português da Alura levam aos capítulos sobre consulta, arquitetura de uma API e documentação. Cada vídeo tem uma pergunta de observação e uma aplicação na oficina.

Referências técnicas consultadas em 27/11/2026 incluem a [criação de requisições no Bruno](https://docs.usebruno.com/get-started/bruno-basics/create-a-request), os [aplicativos .NET baseados em arquivo](https://learn.microsoft.com/pt-br/dotnet/core/sdk/file-based-apps), os [parâmetros](https://swagger.io/docs/specification/v3_0/describing-parameters/) e as [respostas](https://swagger.io/docs/specification/v3_0/describing-responses/) do OpenAPI.

O teste `node site/scripts/test-api-course.mjs` compila os dois exemplos progressivos e a implementação completa e verifica 11 respostas HTTP contra os exemplos, inclusive combinação, lista vazia e parâmetros inválidos. Em DOM simulado foram conferidos previsão, feedback, troca de filtros, navegação por URL e downloads.

### Primeiro contato com uma API

A entrada da oficina agora oferece quatro partes. “Primeiro pedido” começa pela busca simulada de todos os chamados, apresenta o vocabulário depois da resposta e só então propõe um filtro, com previsão, pista e conferência. O registro escrito neste exercício reaparece em “Documentar” no mesmo navegador. A parte “Combinar filtros” mantém seu endereço anterior. Em C#, a leitura guiada acompanha dois registros pela mesma condição em sete passos. As 11 chamadas HTTP e as interações de previsão, rascunho e navegação foram testadas.

## 15/12/2026 — Sala de estudos e Plantão de APIs

A [auditoria de dezembro](docs/AUDITORIA-2026-12-15.md) compara o trabalho com a revisão `8e9baa798e4409115bc57e08e318269ac2f369d7` da principal. O endereço público e o fluxo de publicação pelo GitHub Pages foram mantidos. A execução 49545869733 publicou a versão `c2ee4146` e os arquivos servidos foram comparados com a compilação local.

- **Hoje** recomenda um chamado e recupera a aula de C#. A navegação inclui Formação C#, Meu projeto, Biblioteca, Plantão de APIs, APIs do zero, APIs e MCP e Autonomia. As URLs antigas de módulos, filtros da biblioteca, aulas e oficinas continuam disponíveis. A busca de atalhos reconhece casos e aulas. Em telas pequenas a Furina abre a pedido e recebe o contexto da etapa.
- Use `?laboratorio=plantao` para retomar ou acrescente `&caso=rede`, `&caso=vazio` ou `&caso=prioridade`. Os três casos de `site/src/data/deskCases.ts` comparam consultas ao contrato da oficina. A explicação do estudante faz parte do relatório. O site verifica os passos e a revisão de múltipla escolha, sem avaliar o significado do texto livre.
- A chave local `curva-aberta-plantao-v1` contém o último caso, registros e a primeira anotação. A leitura aceita a anotação anterior em `curva-aberta-api-primeira-consulta`. O backup mantém a versão 1 e combina cada caso inteiro. A preferência de menu usa `curva-aberta-menu-compacto`. As notas coletivas e os anexos seguem no serviço existente, fora do backup local.
- O [guia da bancada](site/public/lab/api/LEIA-ME.md) lista as fontes consultadas e explica a coleção. Ao editar a API, o contrato ou as requisições, execute `python3 site/scripts/package-desk.py`, depois confira com `--check`. Publique o ZIP junto com os fontes. Mantenha o teste de equivalência do simulador com o servidor .NET em `site/scripts/test-api-course.mjs`.
- Os testes locais da interface, armazenamento, modo offline, exemplos C#, HTTP, Bruno e serviço de notas passaram. A auditoria detalha o alcance. No GitHub, passaram a compilação, a validação da interface, a oficina de API e o laboratório .NET. A primeira conferência de links no GitHub encontrou uma referência administrativa em um registro de outubro. O histórico agora descreve o destino e a porta em texto simples. O painel autenticado não é material de estudo. Permanecem pendentes a avaliação com estudantes, aparelhos físicos e leitores de tela.

## 15/12/2026 — Formação para quem começa do zero

A [primeira aula](https://hills808.github.io/base-conhecimento-desenvolvimento/?visao=formacao&inicio=1) começa com o aviso da biblioteca. **Hoje** dá prioridade ao percurso de C# e mantém o acesso aos casos de API. O diagnóstico continua opcional. Os endereços das primeiras 19 aulas foram preservados.

- A sequência vai da instrução e do valor guardado até decisões, coleções, funções locais e objetos. As aulas 20 a 24 estão em `site/src/data/guidedBridge.ts`. A última aplica uma regra de seleção a objetos de uma fila. Os exemplos usam os materiais em português do Microsoft Learn indicados em `guidedCourse.ts` e capítulos de uma aula em português do canal Fredi. Os intervalos foram selecionados pelos capítulos publicados. A checagem automatizada verifica os limites dos trechos, sem avaliar a gravação inteira.
- `guidedBuild.ts` reconhece um subconjunto das instruções ensinadas nas aulas 2 a 6. O simulador não executa código livre. O último programa é conferido com valores iniciais 8, 20 e 99. A leitura na aula 7 pode ser feita sem instalar o SDK. O registro de leitura não comprova a execução local.
- `guidedReview.ts` contém três versões de revisão para cada uma das 24 aulas. `lessonReview.ts` diferencia a prática guiada, a revisão com ajuda e o acerto na primeira conferência sem pista. Um erro abre ajuda. Outra versão permite uma tentativa nova. A página Hoje sugere uma revisão após 24 horas e, depois de acertos sem pista em versões diferentes separadas por pelo menos 24 horas, após sete dias. Os intervalos são uma escolha de organização. Não bloqueiam a navegação. A explicação continua sendo uma autoavaliação.
- Na [oficina de consultas](https://hills808.github.io/base-conhecimento-desenvolvimento/?laboratorio=apis&parte=escrever), a resposta precisa coincidir com a previsão e o pedido precisa conter os dois filtros. A tabela e as entradas vêm do contrato local. A oficina registra apenas os identificadores dos exercícios resolvidos. O caminho digitado fica no estado da tela. A documentação e os casos do plantão continuam disponíveis.
- A chave `curva-aberta-formation-v1` aceita os campos opcionais `panel`, `build`, `setupMode` e `review` em cada aula. O histórico de revisão guarda a primeira e a última demonstração por versão e tipo de ajuda. A chave `curva-aberta-plantao-v1` aceita `requests`. A combinação de cópias preserva os registros anteriores ao importar uma versão antiga.
- Para reproduzir a validação, em `site/` use Node 24 e o SDK .NET 10. Execute `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `node scripts/test-formation-examples.mjs` e `node scripts/test-api-course.mjs`. Os testes conferem saída, correções, exercícios de construção, 72 programas de revisão e 20 chamadas HTTP locais.
- A verificação em Chromium percorreu o fluxo de 24 aulas com dados fictícios, testou os cinco exercícios do painel e conferiu a recuperação em navegador com armazenamento limpo. A oficina foi exercitada com larguras de 320, 390 e 1366 px, incluindo entradas inválidas, lista vazia e retorno à próxima consulta. Esses testes não medem o aprendizado de uma pessoa.

## 15/12/2026 — Entrada e primeira experiência de C#

- **Início** destaca uma atividade e mostra três aulas por vez. A retomada usa a última tentativa com trabalho salvo. As revisões continuam em destaque quando disponíveis.
- **Minha trilha** reúne as 24 aulas. **Meu projeto** mostra o painel de senhas, as tentativas e as anotações. No computador, **Explorar** abre a biblioteca, as oficinas, o diagnóstico e a opção de exibir a Furina. No celular, esses links ficam no menu superior.
- Na primeira aula, o computador da ilustração mostra o aviso. Alterar a mensagem e executar novamente libera o atalho para a prática. Os três passos continuam acessíveis pela navegação da aula. A simulação mantém os dados locais e o formato da cópia de estudo.
- As duas ilustrações 3D originais ficam em `site/src/images`. O Vite inclui as versões WebP na compilação e na cópia offline.
- Verificação em Chromium com dados de teste. Conferidos os três passos das 24 aulas em 320, 390, 820 e 1366 px, a navegação pelo teclado, os temas, a retomada da aula 1, a anotação no projeto, a revisão e a reabertura sem rede após ativar o modo offline.

## 16/12/2026 — Plano, editor, reforço e simulador

- Em `?visao=plano`, o roteiro diário oferece C# ou APIs e usa 10, 25 ou 45 minutos como limite estimado. Mantém as etapas até a virada do dia local ou até o aluno pedir uma reorganização. A conclusão usa os registros das atividades.
- Em `?visao=editor`, o aluno pode alterar e executar programas de console das 24 aulas. O compilador Roslyn roda no navegador com .NET WebAssembly. O editor tem rascunho por aula, código livre e desafios com 29 casos de teste. O arquivo de cerca de 13 MB só é baixado ao executar.
- Em `?visao=reforco`, 48 variações retomam erros, dúvidas e pedidos de revisão. Um acerto no treino não conclui automaticamente a aula.
- Em `?visao=simulador`, duas demandas fictícias incluem quatro consultas cada, análise de evidências e relatório em Markdown. A validação confere os exemplos e campos objetivos. O aluno revisa a clareza do texto.
- As novas seções entram na cópia local do estudo. Os anexos públicos continuam separados. A geração do pacote e as verificações do editor estão em `site/DEPLOY.md`.

## 17/12/2026 — Retomada auditada e correções locais

- Auditoria detalhada em [docs/AUDITORIA-RETOMADA-2026-12-17.md](docs/AUDITORIA-RETOMADA-2026-12-17.md). A `main` publicada verificada é `3ad8c4f`; os quatro workflows associados passaram. Plano, editor, reforço e simulador abriram em produção num navegador isolado; o exemplo C# da primeira aula executou.
- O clone anterior `curva-formacao` segue em `8e9baa7`, limpo. `curva-anexos` segue intacta; um teste de anexos só existe ali, e os demais arquivos da pasta diferem do Git atual. Não foi inferido histórico interno da sessão antiga.
- Branch local `auditoria-2026-12-16`, na cópia `curva-auditoria`: elimina a colisão de nomes de `DailyPlan.tsx`/`dailyPlan.ts` no Windows, aceita CRLF na conferência dos guias e atualiza Vite de 8.0.13 para 8.4.4 após aviso crítico de `npm audit` ligado ao servidor de desenvolvimento. `npm audit` agora informa zero avisos.
- Tipos, 76 testes e build completo com compilador C# e offline passaram após as correções. O diff foi revisto e o head remoto reconfirmado em `3ad8c4f`. Nada nesta branch foi publicado. Próximo checkpoint: propor a integração; após eventual publicação, repetir a conferência no site publicado. Aparelho físico, leitor de tela e uso sem conexão real continuam fora desta rodada.

## Fase 1 — Confiabilidade e autonomia

- O editor mantém rascunhos distintos por aula e modo. A última execução aprovada guarda código, entrada e data e pode ser consultada em Meu projeto ou recuperada no editor com opção de desfazer. O backup combina os registros e mantém o histórico legado sem atribuir aprovação a código cuja versão não foi guardada.
- Os desafios M02, M03 e M05 passaram a usar entradas variadas. A aula 24 testa limites, estados, vários chamados, ordem e entrada vazia. As 24 soluções de referência foram verificadas em 37 casos com .NET 10.
- O plano de APIs exige uma nova previsão conferida e o registro escrito na primeira consulta. Início mantém o foco de APIs depois de terminar o plano. Os relatórios pedem uma comparação objetiva de duas respostas. O texto continua sujeito à autoavaliação.
- Conferência local: tipos, 79 testes do site, seis do serviço e build. No Chromium, a aula 24 rejeitou saída fixa, aprovou os quatro cenários, preservou os dois rascunhos e recuperou a solução aprovada com desfazer. Exportação, importação em perfil vazio e execução offline após preparação também passaram. O plano não concluiu com a previsão errada e uma anotação isolada. A entrega da missão Fila de acesso exigiu a comparação adicional.
- A revisão independente de QA encontrou dois casos adicionais. A comparação de saída vazia agora rejeita inclusive uma quebra de linha indevida, e o plano conserva a conclusão de registros legados da primeira consulta. Novos registros distinguem explicitamente a previsão ainda pendente da conferida. Os testes de regressão cobrem os dois casos.
- Próximo checkpoint: revisar e integrar as mudanças locais, publicar quando autorizado e repetir o fluxo no endereço público. Avaliação com alunos, aparelho físico e leitor de tela permanecem pendentes.

## 18/12/2026 — fechamento local da fase 1

A revisão de Astra reproduziu uma perda na combinação de cópias. Editar apenas em Código livre criava um desafio inicial automático que podia prevalecer sobre o código antigo importado. O registro agora distingue esse estado de uma edição intencional, inclusive apagar todo o texto. O Chrome em 375 px confirmou pela interface que a importação padrão e a recarga preservam o desafio legado e o programa livre.

QA identificou lacunas nas duas missões. Os testes agora conferem cada alternativa, a manutenção de entregas antigas, a exigência de comparação em rascunhos antigos e a conclusão da primeira missão antes de avançar no plano.

Passaram 82 testes do site com .NET habilitado, verificação de tipos e notas, seis testes do serviço e 20 consultas HTTP locais. Pacote offline 0e429bdb57e98d78 com 161 arquivos. No pacote final, Chrome com largura de 375 px e perfil descartável, as duas missões passaram do contrato às quatro consultas, análise e relatório. A comparação incorreta manteve o formulário aberto e a correta permitiu concluir. As duas entregas sobreviveram à recarga. Após preparar o modo offline e executar C# conectado, a aula 24 passou nos quatro casos novamente após desligar a rede do navegador e recarregar. Próximo passo é revisar a integração, publicar quando autorizado e repetir as verificações no endereço público. Permanecem pendentes alunos iniciantes, leitor de tela e celular físico.

## 18/12/2026 — produção da fase 1 e início local da fase 2

Publicado 17b7002, Pages 50363552535, conteúdo 50363552349 e interface 50363552339 aprovados. Em perfis descartáveis no endereço oficial, Chrome a 375 px, conferidos navegação, previsão errada e corrigida, plano de 10 minutos e foco de APIs, duas missões após recarga, importação legada com código livre, rejeição de saída fixa, recuperação, desfazer, exportação e quatro casos da aula 24 com rede e offline. Sem escrita em notas e anexos públicos.

Na branch fase-2-autonomia, a aula 24 oferece prática opcional após divergência de saída. As três respostas foram verificadas localmente no Chrome. Somente a correção do programa aprovou o desafio. Tipos, build e 81 testes padrão passaram. Próximo passo é validar com iniciantes e estender a prática a M02 e M03. Não há histórico individual de erros nesta etapa.

## 18/12/2026 — fase 2 local, competências e prática

O editor oferece comparação de dois programas nas 23 primeiras aulas após divergência de saída e prática de fila na aula 24. A ajuda dos pares considera aprovação e reforço com ou sem pista. Meu projeto mostra evidências por aula e prioriza sequências de dificuldades, com retorno ao editor após o reforço. O backup inclui a última sequência por aula, tipo, data e assinatura, sem histórico de código adicional. O simulador tem dois exercícios extras de estoque e cobrança, sem persistência das respostas nem chamadas externas.

Na branch fase-2-autonomia passaram tipos, 85 testes com .NET, seis do serviço, 20 consultas HTTP locais e build a5d059cf55862bc1. Chrome a 375 px conferiu as demandas extras, recorrência e link do painel na aula 1, prática da aula 24, missões anteriores, importação legada e execução offline. Próximo passo é validar a redução de ajuda com estudantes e revisar antes de publicar. Produção continua em 17b7002.

## 18/12/2026 — publicação e revisão da fase 2

Produção em 504670c. Pages 50365709303 e interface 50365709117 aprovados. Conteúdo 50365709379 passou na segunda execução. O Chrome oficial aprovou as 24 soluções em 37 casos, as práticas, o painel, as demandas, as missões, o backup e o editor offline. NHK ainda apresentou erro HTTP/2 no Chrome deste ambiente. A revisão encontrou uma lacuna ao retomar reforço já resolvido após novos erros. Histórico preservado no cenário testado. Próxima proposta é dirigir o treino ao tipo de erro e voltar ao rascunho. Ver [evidências e critérios de aceite](docs/FASE-2-PRODUCAO-2026-12-18.md). Esta proposta ainda não foi implementada.

## 18/12/2026 — fase 2.1 local, retomada pelo editor

Na branch fase-2-1-retomada, os acessos pelo editor e pela dificuldade em Meu projeto usam origem=editor. A formação e a revisão mantêm os destinos anteriores. A retomada guarda uma tentativa de treino por aula, separada do rascunho do desafio e do código livre. O acerto registra se houve pista, libera outro exemplo opcional e oferece voltar ao mesmo programa. Só a aprovação no editor encerra a dificuldade.

Há dois exemplos para cada diagnóstico CS1002, CS1026, CS0103, CS1010 e CS0029. Outros diagnósticos recebem um exercício básico de compilação. Em caso de saída divergente, cinco aulas praticam condições com várias entradas e 19 pedem interpretação. A explicação em palavras continua sendo uma reflexão do aluno. O registro de acerto sem pista significa que a pista do treino não foi aberta.

O QA identificou datas com fuso, provas incompatíveis com ajuda e contagens divergentes. O treino normaliza a data, verifica a coerência da ajuda e combina contadores independentes sem contar duas vezes a mesma cópia. Em conflitos de texto do treino, fica a edição mais recente. O backup de recuperação continua disponível.

Validação local do pacote cce42ddd0486b0f0. Tipos e build passaram, 96 testes do site com .NET, 12 cenários de compilação e correção incluindo fallback, seis testes do serviço e 20 consultas HTTP. No Chrome a 375 px, duas variantes em cada uma das 24 aulas foram testadas a partir de uma cópia sintética com dificuldades. No percurso real da aula 1, um treino anterior concluído não bloqueou a nova correção. Recarga, importação em perfil vazio, versão aprovada, código livre, ajuda, segundo exemplo sem pista, rascunho e volta à revisão conferidos. Os cinco diagnósticos foram praticados sem rede após preparar o navegador. Missões, demandas e aula 24 também passaram.

Produção permanece na fase 2, 504670c. Próximo checkpoint é publicar a fase 2.1 quando autorizada e conferir o percurso no endereço oficial. Avaliação com iniciantes, celular físico e leitor de tela permanecem pendentes.

## 18/12/2026 — fase 2.1 publicada e piloto local da fase 3

A main recebeu b10443d. GitHub Pages 50370816105, interface 50370816099 e conteúdo 50370816082 passaram. No endereço oficial, o Chrome confirmou o percurso da aula 1 com reforço anterior, duas falhas, pista, importação em outro perfil, segunda versão sem pista, retorno ao rascunho e aprovação. Os cinco diagnósticos funcionaram offline após preparação. Verificados também seis exemplos de interpretação e lógica nas aulas I01, U09 e M05, duas missões de APIs, aula 24 offline e nove entradas em três larguras.

Na branch fase-3-estoque, Simulador > Prática extra > Corrigir e executar a regra de estoque em C# executa o programa localmente e simula a resposta HTTP. A demanda de separação contém dois defeitos. O programa inicial acertou dois casos, a correção de igualdade acertou três e a solução completa passou nos quatro. Testados offline após preparação, edição, recarga, recuperação, desfazer e transporte do código e da solução aprovada para outro perfil. Tipos, build b0d79c5ad5145e6a e 100 testes com .NET passaram. Sem publicação da fase 3. Próxima proposta é permitir que o aluno crie um pedido de teste e preveja o resultado antes de executar a regra.

## 18/12/2026 — fase 3 local, testes próprios e cobrança

Na branch fase-3-estoque, o simulador executa C# para estoque e cobrança e simula as respostas HTTP. Cada editor guarda rascunho, última aprovação e até seis entradas pessoais distintas com a previsão mais recente para cada uma. A tela compara a previsão e o programa com a regra. Apenas os quatro testes da demanda aprovam a solução. A cobrança considera os títulos abertos com mais de 30 dias e mantém a ordem original.

Sol preparou a demanda de cobrança. Na revisão, QA apontou importações ambíguas com entradas duplicadas ou linhas extras. Agora são rejeitadas antes de gravar. Mentor Prático identificou a inconsistência no exemplo de previsão e sugeriu a pista opcional sobre os operadores. Ambos os ajustes foram aplicados.

Passaram 106 testes com .NET habilitado, tipos e build e18fdea5ff8051cd. No Chrome a 375 px, em perfil descartável, testados os dois editores, entradas inválidas, previsão e execução divergentes nos dois sentidos, os quatro casos de cada demanda, execução sem rede após preparação, restauração de solução e desfazer. Em outro perfil, o backup recuperou as duas edições, os códigos aprovados e os testes pessoais. Sem publicação. Próxima sugestão é uma investigação guiada em que o aluno reproduz um defeito e registra como o teste dele comprova a correção.

## 18/12/2026 — fase 3 publicada e investigação #1042 local

Produção em d4b1470 após publicação de 7c704d8 e ajuste do link da Escola Virtual para a página oficial da Fundação Bradesco. O catálogo externo entrou em ciclo de redirecionamentos. Pages 50420733620, conteúdo 50420733612 e interface 50420733720 passaram. No Chrome oficial, nove entradas em três larguras, biblioteca, missões, retomada de C#, perguntas de operação, casos próprios, código inicial, parcial e aprovado das duas demandas, uso offline após preparação, cópia e restauração em perfil limpo passaram.

Branch investigacao-1042 local. Simulador > Investigar chamado #1042. Reproduz cobrança de título pago com C# real, pede hipótese, correção, quatro testes e explicação escrita para registro local. A explicação é autoavaliada. Backup por registro inteiro. Conferidos 107 testes com .NET, tipos e build. No Chrome a 375 px, a hipótese incorreta exibiu pista, a versão defeituosa não liberou entrega, a correção passou nos quatro cenários, o registro sobreviveu à recarga e uma edição exigiu nova execução. Pacote final fac6e2963f9a4b4d. Próximo passo sugerido é o aluno criar o próprio caso de regressão e exportar as evidências do incidente. Sem publicação da investigação.

## 19/12/2026 — nova identidade visual em revisão local

A branch `identidade-curva` saiu de `df5a36d` e inclui a investigação #1042 já presente nessa base. As mudanças foram feitas na cópia de auditoria. Não houve envio ao GitHub nem publicação. A última evidência de produção neste registro é `d4b1470` em 18/12. A revisão visual não consultou de novo o site público, o remoto ou o progresso do usuário.

O [guia de identidade](site/DESIGN.md) descreve a marca em C, o caminho nas montanhas em dois temas, as ilustrações, as cores compartilhadas e os critérios de conferência. A nova página inicial indica a atividade recomendada pelo plano, mostra o progresso e oferece acesso direto às práticas. As áreas de formação, projeto, editor, simulador, reforço, APIs e biblioteca seguem a mesma direção. O menu e a busca usam a mesma lista de destinos. A Furina usa uma faixa própria abaixo de 1440 px até ser movida manualmente. As chaves e os formatos de armazenamento foram preservados.

### Verificações na versão local

- Compilação, tipos e 107 testes com .NET habilitado passaram sem testes ignorados. O pacote offline `6c49700453ef1d52` tem 161 arquivos públicos, com o compilador sob demanda.
- No Chrome, 19 entradas em 13 larguras de 320 a 1440 px, mais 21 aulas em três larguras, em ambos os temas. Foram 620 combinações sem transbordamento lateral detectado, cobrindo as 24 aulas.
- O axe não apontou violações nas verificações selecionadas em 19 páginas, dois temas e duas larguras, além do menu, busca, dica e backup. Conferidos também teclado, movimento reduzido, atalhos e retorno de foco.
- A revisão independente reproduziu e depois confirmou a correção de três falhas em 320, 390 e 768 px, com toque emulado nos dois temas. A busca voltou a encontrar os nomes do menu, Esc voltou a Explorar e a Furina deixou de cobrir a trilha e o rodapé na posição inicial. No ajuste final, os controles da dica inicial couberam sem rolagem nas seis combinações.
- Confirmados com dados fictícios a primeira mensagem, a retomada após recarregar, a troca para o plano de APIs, a consulta simulada, a execução de C#, a exportação e a combinação de uma cópia. O início e o editor funcionaram sem rede após a preparação e a primeira execução online.
- A prévia visual local separada do repositório reúne 56 capturas e a comparação com a entrada anterior. Faltam validações em aparelho físico, leitor de tela e atualização de uma instalação anterior do aplicativo.

Antes de publicar, revisar a identidade e decidir se a entrega incluirá a investigação #1042 da branch de origem. A evolução pedagógica sugerida em 18/12 continua pendente.

## 19/12/2026 — identidade visual e investigação #1042 publicadas

A main remota recebeu os commits df5a36d e c5c8041 em avanço direto desde d4b1470. O endereço oficial confirmou o pacote offline e7581fb5c4ca1274 com 161 recursos públicos. A publicação [Pages](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/50508484442) e a [validação de estudo e interface](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/50508484477) passaram. No CI, 104 testes passaram e dois foram ignorados por ausência de CURVA_DOTNET, além de seis testes de backend aprovados. A suíte local foi repetida com .NET configurado e teve 107 aprovações, sem falhas ou testes ignorados.

A [validação de conteúdo](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/50508484503) passou no Markdown. A verificação externa de links falhou e foi repetida. Na segunda tentativa restou Tandem (HTTP 503, confirmado também na consulta direta). A referência Braille Institute voltou a responder. Não foi identificado problema nos recursos internos da aplicação.

### Conferência no endereço oficial

- 316 combinações de entrada, largura e tema, incluindo as 24 aulas, sem transbordamento lateral detectado. 76 verificações selecionadas do axe em 19 entradas, duas larguras e dois temas sem violações detectadas.
- Primeira aula, conclusão e progresso 1/24 após recarregar, retomada, plano de APIs, consulta simulada, editor C# e busca em perfil descartável. Exportação e combinação da cópia, preparação offline e execução de C# sem rede aprovadas.
- Demandas Fila de acesso e Alertas de rede com quatro consultas cada, análise, registro, exportação Markdown e recarga. Exercícios C# de estoque e cobrança com versão defeituosa, correção e caso pessoal aprovados.
- #1042 com reprodução do título pago, hipótese incorreta e pista, hipótese correta, rejeição da versão original, quatro testes aprovados pela correção, registro de entrega, recarga, restauração em outro perfil e invalidação após edição. A revisão independente também conferiu cancelamento da execução.
- Em 320, 390 e 768 px, nos dois temas, o menu, setas, Ctrl+K, Escape, três buscas exatas, dica e pausa da Furina e links da trilha funcionaram. Os testes usaram Chrome e perfis descartáveis. Aparelho físico, leitor de tela e atualização de uma instalação offline anterior permanecem pendentes.

### Melhorias identificadas

1. Ensinar regressão na própria investigação #1042 com caso pessoal, previsão e resultado. A revisão reproduziu uma condição indevida que aceita títulos abertos com zero dias e ainda passa nos quatro casos fixos. Incluir esse limite e preservar evidências com a versão do conjunto de testes. Automatizar a jornada de reprodução e correção, configurar os testes .NET no CI e exportar o relatório.
2. Manter a preferência de exibição da Furina durante a navegação e recarga e contextualizar dicas nas aulas. Os comportamentos atuais já existiam em d4b1470.
3. Conferir novamente a disponibilidade do Tandem e revisar seu link no catálogo e guia de idiomas quando houver página oficial funcional.

Evidências da revisão em perfis descartáveis guardadas localmente. O código publicado permanece em c5c8041. Este checkpoint documental é local.

## 19/12/2026 — Leitura e exemplos para quem começa do zero

Na branch local aulas-didaticas, a partir de 7c39fbf. Sem publicação. O último site oficial verificado segue em c5c8041.

- Reorganizadas as 23 aulas conceituais em blocos com subtítulos, explicação inicial, exemplo, resultado e leitura passo a passo. A aula 7 preserva os dois modos de prática. Tipografia local de estudo também aplicada às APIs. Nenhuma migração do progresso.
- A primeira atividade relaciona o aviso da biblioteca à instrução, à mensagem e à saída. A prática permite consultar o código de referência. A compilação verifica se cada trecho tem título e se a marcação do código está completa.
- Passaram a checagem de tipos, 107 testes e a verificação de notas. Compilação com 161 arquivos offline, versão 5fc9769b61d34a64. Execução dos exemplos .NET, exercícios de previsão e correção, painel de senhas e 120 programas de revisão e reforço.
- Chrome local com perfil isolado. As três partes das 24 aulas nos dois temas em 320, 390, 768, 1280 e 1440 px totalizaram 720 verificações sem transbordamento horizontal. Percorridos 109 passos dos exemplos. Testada a primeira prática com erro, correção, registro e recarga. Conferidos os dois modos da aula 7. Axe sem violações detectadas na amostra de seis aulas e cinco partes de APIs nos dois temas.
- Capturas locais na pasta Aulas Curva Aberta ao lado do projeto. Falta observar uma pessoa iniciante usando as primeiras aulas sem orientação. Após autorização de publicação, conferir o site oficial e a atualização offline.

## 19/12/2026 — Publicação das aulas e piloto de simulações

- Publicado 369d31d na main. GitHub Pages 50543940525 e os três fluxos de validação passaram. Em produção, 720 verificações de largura, 109 passos, prática e recarga I01, modos I07 e axe em seis aulas e cinco telas de APIs nos dois temas passaram. Em perfil separado, QA validou I02, rascunho, navegação e execução C# offline após preparação online.
- Piloto local em simulacoes-visuais. Estados didáticos predefinidos para I06, U07 (duas ou zero vagas) e U14. Tipos e build passaram. Chrome em 320 e 1280 px confirmou avanço, retorno, reinício, destaque e saída final nos quatro percursos. Captura Simulacao.png na pasta Aulas Curva Aberta.
- Próximo passo sugerido é automatizar a comparação dos estados com os exemplos C# antes de ampliar a cobertura. Piloto sem publicação.

## 19/12/2026 — Simulações publicadas e expansão local

- Publicado 1398a9f na main (Pages 50544715996). Produção validada nas aulas 6, 9 e 18, inclusive zero vagas. Conferidos memória, linhas, saída, retorno e reinício. Axe nos dois temas, 720 verificações de largura e 109 passos da leitura guiada sem falhas. QA percorreu a aula 18 offline pelo teclado.
- Branch local previsoes-guiadas. Simulações predefinidas nas 24 aulas e desafio opcional de saída. Validação na compilação compara saídas cumulativas com os exemplos. Tipos, 107 testes e build passaram. Chrome local verificou 40 previsões e mais duas com zero vagas, com erro e nova tentativa em cada percurso. Axe nas aulas 3, 9 e 24 nos dois temas. Prévia Previsao.png na pasta Aulas Curva Aberta.
- Expansão ainda sem publicação. Próximo passo sugerido é avaliar com iniciantes se as pistas de erro ajudam e acrescentar previsões de valores na memória.

## Expansão das 24 aulas publicada e desafios de raciocínio locais

- GitHub Pages 50551069893 publicou 4f61365. No site oficial, 42 previsões nas 24 aulas incluindo o cenário alternativo de vagas, erros e acertos, 720 verificações de largura, 109 passos e axe em três aulas nos dois temas passaram. QA percorreu a aula 24 offline pelo teclado. O foco cai no corpo da página após acertar e o fluxo pode continuar com Tab.
- Branch local desafios-raciocinio corrige o foco da previsão e inclui 13 desafios de valor, 11 de caminho e 24 de erro. O placar é temporário e independente da conclusão da aula. Validação de estrutura no build.
- Localmente passaram tipos, 107 testes, build, compilação e execução dos 48 exemplos C# em lote .NET, tentativa errada, acerto, destaque e reinício de cada desafio no Chrome, foco em Avançar na aula 24 e axe em quatro aulas nos dois temas. Prévia em Aulas Curva Aberta/Raciocinio.png. Sem publicação desta etapa. Próxima verificação após autorização é repetir o fluxo no site oficial, inclusive offline e por teclado.

## 48 desafios publicados e integração adaptativa local

- Produção recebeu 7934b66 e a correção de foco e4d8be0 (Pages 50552191533). A primeira publicação teve falha externa no Tandem. As três verificações passaram na última. Avaliadas 720 combinações de largura, 109 passos, axe em quatro aulas nos dois temas e aula 18 offline em perfil descartável. Após a correção, repetidos os 48 desafios em produção com erro, acerto, destaque, reinício e foco, além da previsão da aula 24.
- Branch local aprendizagem-adaptativa. Pistas para as 96 alternativas incorretas. A segunda tentativa errada destaca a linha. A última dificuldade por aula guarda tipo, data e indicação de repetição no progresso local e backup, sem texto das respostas. Sugestão usa a fila de reforço e respeita outras atividades em andamento. Placar temporário. Nenhuma publicação desta etapa.
- 110 testes, tipos, build offline 71db035604663ce5, 96 erros nos desafios no Chrome, axe em quatro aulas e ciclo de plano, rascunho após recarga, reforço e novo erro da aula 18 verificados localmente. Prévia Adaptativa.png na pasta Aulas Curva Aberta. Pendente validar em produção após autorização e observar utilidade das pistas com iniciantes.

## Aprendizagem adaptativa publicada e mapa local

- Produção aca3476, Pages 50552882227 e demais verificações aprovadas. Chrome em perfis isolados conferiu 96 pistas, 48 desafios, foco, 720 combinações de largura e 109 passos, ciclo de reforço na aula 18. QA validou aula 6 offline e backup em outro perfil.
- Branch mapa-competencias, ainda local. Minha trilha mostra 24 competências com ação sugerida a partir das práticas, revisões e reforços. Duas versões sem pista separadas por 24 horas indicam consolidação. Início, cabeçalho, rodapé, trilha e aulas usam largura flexível. Navegação lateral pelo módulo a partir de 76rem.
- 116 testes, tipos e build offline ceb2540d3bfd8b7b aprovados. Chrome local conferiu 864 combinações de aulas, os 24 seletores nos dois temas, caminho ao reforço e mapa de 320 a 2560 px. Axe na trilha nos dois temas. Prévias em Aulas Curva Aberta com dados fictícios em MapaExemplo e MapaCelular. Próximo passo é validar no site após autorização.

## Mapa publicado e áreas de trabalho ampliadas localmente

- Commit 0874443 publicado com sucesso no Pages 50553571014. Em produção, 864 verificações de layout nas 24 aulas, 109 passos, seleção das 24 competências nos dois temas, ligação ao reforço e axe na trilha aprovados. QA verificou prática e revisão sem pista no mapa offline. O pipeline de estudo passou com 113 testes e 2 ignorados. A verificação de links falhou após nova tentativa por indisponibilidade HTTP 502/503 do Tandem no guia de idiomas.
- Branch local espaco-demais-areas amplia editor C#, biblioteca e detalhes, simulador, reforço e plantão em telas grandes. APIs agora dispõe navegação lateral e orientação na lateral em telas largas. Textos permanecem limitados para leitura e telas estreitas mantêm fluxo vertical.
- 116 testes locais, tipos e build offline a4aee17b24a03ae8. Chrome conferiu 11 telas, dois temas e sete larguras, sem transbordamento. Axe em seis áreas e dois temas. Editor executou código e preservou rascunho após recarga. Busca da biblioteca e consulta e navegação de APIs testadas. Prévias na pasta Aulas Curva Aberta. Esta etapa permanece local para validação em produção após autorização.

## Expansão publicada e análise do próximo passo

- Produção ff26a09, Pages 50575437660. Estudo e interface 50575437534 com 113 testes do site aprovados e 2 ignorados, mais 6 do suporte às notas aprovados. Links 50575437507 falhou duas vezes por HTTP 503 em tandem.net/en no guia e no catálogo. Sem mudança nesses links.
- Chrome isolado, 11 telas × 7 larguras × 2 temas sem transbordamento horizontal. Axe em 10 telas nos dois temas. Rascunho e execução C#, busca e abertura de módulo, retomada do simulador, entrada na bancada, reforço e consultas funcionaram. QA confirmou cinco etapas da oficina offline após cache, teclado, rascunho e toque emulado. Sem teste em aparelho físico.
- Próxima prioridade recomendada após análise de produto e QA. Fazer o mapa reconhecer a aprovação no editor como evidência de prática, preservando os critérios de revisão para domínio. Reproduzido em produção na aula 6 com perfil novo. Após saída 7, 3, 7 aprovada, Meu projeto contou um desafio e o mapa exibiu Sem registro. Validar que rascunho e execução livre não promovem a competência, que um novo rascunho preserva aprovação e que reforço pendente continua prioritário.
- Em seguida, destacar a segunda variação sem pistas após o acerto com ajuda, hoje oferecida como Tentar outra versão. Corrigir o foco da oficina ao mudar de etapa. Em Combinar filtros o foco voltou a MAIN e foram necessários sete Tab até o primeiro controle do conteúdo. Hipóteses de melhoria, sem implementação nesta etapa.

## Progresso e Autonomia — implementação local

Branch progresso-autonomia a partir de fa7e1b6. Última publicação registrada em ff26a09. Sem envio ou publicação desta fase.

- Mapa de competências considera o desafio aprovado no editor como prática. Rascunho posterior preserva a aprovação. Reforço continua prioritário e a consolidação exige duas revisões diferentes sem pista com pelo menos 24 horas de intervalo.
- Tentar sozinho agora oferece outra versão em branco. Meu projeto permite retomar e mostra a passagem de acerto assistido para independente. O backup guarda as duas respostas nessa passagem. Solução revelada não conta como acerto.
- Oficina de APIs posiciona o foco no título da etapa, inclusive pelo histórico. Corrigida disputa de foco ao usar rapidamente o menu e o link de continuação.
- Verificação local em perfis isolados do Chrome. TypeScript e build passaram, pacote offline 6eaea20efbf2db37. 120 testes passaram, nenhum ignorado. Editor da aula 6 executou 7, 3, 7 e abriu revisão pelo mapa após novo rascunho. Conferidas as duas versões das 24 aulas a 360 px. Sem conexão após preparar o cache, retomada do reforço, mapa e cinco etapas da oficina com teclado a 360 e 1440 px. Axe sem violações detectadas na trilha, reforço, projeto e consulta de APIs nos dois temas. Sem aparelho físico ou leitor de tela.
- Próximo passo após autorização de publicação é verificar atualização do cache e repetir percursos no endereço oficial. Backups com a nova evidência devem ser importados nesta versão ou posterior devido à validação estrita dos campos.
