# Curva Aberta · Auditoria de 15 de dezembro de 2026

O caminho principal agora começa com um pedido de uma equipe fictícia. O estudante prevê o que o servidor vai devolver, executa duas consultas e explica a diferença. Quem ainda não conhece GET pode fazer a primeira consulta em [APIs do zero](https://hills808.github.io/base-conhecimento-desenvolvimento/?laboratorio=apis) antes de [abrir o primeiro caso](https://hills808.github.io/base-conhecimento-desenvolvimento/?laboratorio=plantao&caso=rede).

A revisão partiu da versão `8e9baa798e4409115bc57e08e318269ac2f369d7`. Foram examinados os percursos de estudo, a navegação, o salvamento, os exemplos executáveis, o uso offline e a verificação de links. O trabalho preserva o catálogo de 342 registros, as 19 aulas de C#, os dez módulos, o laboratório de 14 etapas e as anotações compartilhadas.

## Achados e mudanças

| Prioridade | O que foi observado | Mudança e forma de conferir |
| --- | --- | --- |
| Alta | A primeira consulta usava uma chave separada que ficava fora da cópia de estudo. | O backup incorpora a nota antiga em texto puro e os novos casos. A importação mostra um resumo, preserva o registro local em caso de conflito por padrão e oferece uma cópia de recuperação. |
| Alta | Com o salvamento bloqueado, o trabalho pode se perder ao sair da página. Durante a revisão, editar uma conclusão também fez o rascunho em memória deixar de passar na validação. | A interface avisa o estudante, permite exportar durante a visita e pede ao navegador um aviso ao sair. O teste de regressão verifica o texto editado, as consultas e a remoção da marca de conclusão. |
| Alta | A oficina explicava GET e filtros. Faltava um percurso que exigisse justificar uma decisão a partir de duas respostas e repetir o teste no servidor. | O plantão liga os quatro chamados do OpenAPI, o simulador, o código C# e a coleção do Bruno. As seis consultas foram executadas também contra a API local. |
| Alta | Em teste sem rede, uma resposta armazenada com `Vary: Origin` não foi encontrada na importação de um módulo. | O serviço offline consulta uma lista fechada de arquivos públicos da própria publicação. Ignora a variação apenas ao buscar esses arquivos. Rotas externas e dados das notas ficam de fora. |
| Média | Para retomar o estudo era necessário procurar as atividades em telas diferentes. A navegação não oferecia um atalho para cada aula. | A tela Hoje mostra a investigação sugerida e a aula de C# a continuar. A busca por atalho leva direto a casos, módulos, etapas e aulas. Meu projeto reúne os registros. |
| Média | Na revisão apareceram contraste insuficiente no contador de busca, links pouco distinguíveis, blocos de código difíceis de percorrer e conteúdo de módulo mais largo que a tela pequena. | Foram ajustados contraste, sublinhado, acesso pelo teclado e largura. Em telas pequenas a guia abre a pedido. Foram repetidos os percursos em temas claro e escuro. |
| Média | A entrada JavaScript incluía dados da biblioteca antes de o leitor abri-la. Havia chamadas a fontes externas mesmo em modo offline. | O catálogo e a guia carregam sob demanda. As fontes estão no próprio site com suas licenças. O arquivo JavaScript de entrada passou de 551,19 para 419,12 kB, ou de 164,16 para 136,07 kB em gzip. São medidas da compilação local com Vite, sem medir tempo de abertura ou o total transferido pela página. |

## Como conferir as investigações

| Caso | Consulta A | Consulta B | Evidência esperada na versão 1.0.0 |
| --- | --- | --- | --- |
| Chamado 102 | `?status=aberto` | `?status=aberto&categoria=rede` | As listas têm três e dois itens. O 102 está aberto e pertence à categoria acesso. |
| Fila vazia | `?status=fechado&categoria=acesso` | `?status=fechado&categoria=acessos` | A primeira responde 200 e uma lista vazia. A segunda responde 400 por categoria inválida. |
| Prioridade | `?status=aberto&categoria=rede` | `?status=aberto&categoria=rede&prioridade=alta` | O 101 continua na lista com prioridade normal. A propriedade aparece na resposta e está ausente dos parâmetros do contrato. |

Use o caminho `/chamados` antes da parte variável de cada consulta. Os exemplos usam dados fictícios. O simulador interpreta localmente um subconjunto de GET. Uma entrada fora do exercício recebe uma orientação, sem requisição externa. Para executar o servidor e conferir o comportamento real, siga o [guia do kit Bruno e .NET](../site/public/lab/api/LEIA-ME.md). O guia também registra as fontes técnicas usadas.

Uma hipótese inicial incorreta é aceita. A conclusão exige que o estudante compare as duas consultas, acerte uma nova questão e escreva uma explicação. O estudante é responsável por revisar o sentido do texto. O Markdown baixado identifica a simulação, as evidências, a conclusão, a limitação e o próximo teste. Ao editar a conclusão, é preciso registrar a investigação novamente.

## Evidências de validação local

| Frente | Resultado observado |
| --- | --- |
| Compilação e conteúdo | TypeScript e build de produção concluídos. Validações de 45 níveis, 63 situações, nove guias offline e 14 etapas com 42 exemplos. |
| Testes do site e do serviço de notas | 33 testes do site e seis do serviço aprovados. A conferência de limite Unicode das anotações também passou. Nenhuma escrita em notas públicas foi necessária. |
| C# e Bruno | Exemplos e correções da formação conferidos com o SDK .NET 10.0.100. As três versões progressivas da API passaram por 17 consultas HTTP, incluindo as seis comparações com o simulador. A coleção no Bruno CLI 4.4 passou nos 12 testes das seis requisições. O ZIP reproduz os 11 arquivos de origem. |
| Percurso do estudante | Em Chromium, conclusão dos três casos, tentativa errada, correção, recarga, comparação em JSON, Markdown, projeto, cópia JSON, restauração, nota antiga, busca e navegação pelo teclado. |
| Interface | 16 telas em oito larguras de 320 a 1536 px, mais abertura das 19 aulas a 320 px. Sem transbordamento horizontal da página ou erro JavaScript observado. Em 41 estados, o axe-core não indicou violações nas regras selecionadas de WCAG 2.0 A, 2.0 AA e 2.1 AA. |
| Offline | Após guardar os arquivos no Chromium, a rede foi desligada. Foi possível abrir o plantão, testar uma consulta, baixar um ZIP idêntico ao original e reabrir uma aula de C#. |

## Reproduzir os testes

A partir da raiz do repositório, com Node.js 24, Python 3 e o SDK .NET 10 instalados, execute os comandos abaixo. Os exemplos .NET podem precisar de rede na primeira preparação.

```sh
cd site
npm ci
npm run typecheck
npm test
npm run build
cd ..
node --test backend/cloudflare/*.test.mjs
python3 site/scripts/package-desk.py --check
node site/scripts/test-api-course.mjs
node site/scripts/test-formation-examples.mjs
```

Para repetir a conferência visual, execute `npm run dev` em `site`. Abra Hoje, Formação, Meu projeto, Biblioteca, Autonomia e os laboratórios. Teste as larguras 320, 375, 768, 1024, 1090, 1152, 1280 e 1536 px. Faça os três chamados, volte à bancada, revise uma resposta, exporte e importe em um perfil descartável. Teste o atalho Ctrl+K, a saída com Esc e a navegação com Tab. Para verificar o modo offline, use a compilação de produção com `npx vite preview` em `site`, guarde o estudo e desligue a rede antes de reabrir um link direto.

## Verificação da versão publicada

O GitHub Pages publicou a revisão `c2ee4146` na execução 49545869733. Os arquivos enviados pelo endereço público foram comparados byte a byte com o build local. A página inicial, a entrada JavaScript, os módulos de formação e investigação, o serviço offline e o ZIP coincidiram. Os fluxos de interface e do laboratório .NET também passaram no GitHub.

Na primeira execução remota dos links, o único erro entre 1.252 verificações foi uma recusa HTTP 403 no painel autenticado da Cloudflare, mencionado no histórico de um acesso administrativo. A referência agora descreve o destino e a porta em texto. A página pública da Khan Academy sobre domínio de unidades e cursos abriu na conferência manual, embora o robô do GitHub tenha recebido 403. A rotina mantém um aviso quando o acesso automatizado é recusado.

## Limites e acompanhamento

- O catálogo gerou 332 endereços únicos para a rotina de verificação. A execução de rede local sobre o catálogo e o Markdown registrou 166 ocorrências de erro em 1.244 verificações, incluindo repetições, falhas de conexão e recusas de acesso. Isso não identifica 166 páginas removidas. Quatro endereços problemáticos na execução anterior passaram com HTTP 200 na conferência separada por HTTP/1.1. O endereço de saúde do serviço de notas é verificado sem ler dados de estudantes. Acompanhe a execução de “Validar conteúdo” no GitHub para distinguir problemas persistentes de falhas da rede local.
- O teste de disponibilidade não confirma idioma, gratuidade, certificado ou conteúdo integral de vídeos externos. Os materiais externos precisam de conexão.
- A varredura em navegador simula dimensões de tela. A avaliação com leitor de tela, em celulares físicos e com estudantes iniciantes ainda precisa ser feita. Uma atividade útil é pedir que alguém explique a diferença entre uma fila vazia e um filtro inválido usando uma consulta nova.
- O progresso pertence ao navegador. Exporte o estudo antes de limpar dados, trocar de dispositivo ou substituir uma cópia. Anotações coletivas e arquivos anexados são públicos e permanecem separados. A infraestrutura das notas não foi alterada.
