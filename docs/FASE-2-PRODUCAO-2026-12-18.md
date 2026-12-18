# Curva Aberta · fase 2 em produção

18 de dezembro de 2026 · [Site oficial](https://hills808.github.io/base-conhecimento-desenvolvimento/) · [Versão 504670c](https://github.com/Hills808/base-conhecimento-desenvolvimento/commit/504670ce9a5dab50b2313f79b537ab70461f983c)

## Decisão recomendada

Priorizar a volta ao código depois de uma dificuldade. O estudante deve conseguir corrigir a causa do erro, praticar em outro exemplo e voltar ao seu próprio programa. Começar pela aula 1, onde foi possível reproduzir a interrupção. Depois de validar o percurso, estender a outras aulas e levar a regra de estoque ao editor.

## Verificação da entrega

O GitHub aprovou [publicação](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/50365709303), [estudo e interface](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/50365709117) e [conteúdo na segunda execução](https://github.com/Hills808/base-conhecimento-desenvolvimento/actions/runs/50365709379/attempts/2). A primeira verificação de links teve três destinos instáveis. Braille Institute e Automate the Boring Stuff abriram no Chrome. NHK Learn Japanese falhou duas vezes no Chrome com erro HTTP/2. A mesma página retornou 200 com o título esperado via HTTP/1.1. Nenhum deles foi alterado pela fase 2. Os critérios de verificação foram mantidos.

Os testes abaixo usaram o serviço publicado, Chrome com perfis descartáveis e dados fictícios. Não houve gravação em notas ou anexos compartilhados.

| Percurso | Resultado observado |
| --- | --- |
| [Editor](https://hills808.github.io/base-conhecimento-desenvolvimento/?visao=editor&inicio=1) | Nas 24 aulas, uma saída incorreta abriu a prática. Nas primeiras 23 foi conferida a previsão B. Na última, as três escolhas deram retornos específicos. As 24 soluções de referência passaram nos 37 casos. O painel marcou 24 códigos aprovados. |
| [Meu projeto](https://hills808.github.io/base-conhecimento-desenvolvimento/?visao=projeto) | Executar duas vezes o mesmo erro e depois alterar o programa resultou em duas divergências. A exportação e a importação em outro perfil mantiveram a contagem. Após o reforço sem pista, apareceram dois campos de previsão. A aprovação no editor encerrou a sequência. |
| [Simulador](https://hills808.github.io/base-conhecimento-desenvolvimento/?visao=simulador) | As missões de acesso e alertas exigiram comparação e sobreviveram à recarga. Estoque e cobrança rejeitaram formulários vazios, mostraram três pistas e aceitaram as evidências corretas. São simulações temporárias. |
| [Plano](https://hills808.github.io/base-conhecimento-desenvolvimento/?visao=plano) | A previsão incorreta recebeu feedback. A correção e o registro concluíram o plano de APIs de 10 minutos e mantiveram o foco na página inicial. Os seletores de 25 e 45 minutos foram exercitados. |
| Preservação e offline | Código livre e legado coexistiram após importação. Recuperar a versão aprovada e desfazer funcionaram. A primeira preparação excedeu o limite do teste de 20 s. Em outro perfil, após preparar o estudo e executar C# online, a aula 24 passou novamente nos quatro casos sem rede após recarregar. |
| Navegação | Nove entradas em 320, 768 e 1366 px, com tema claro ou escuro, sem estouro horizontal ou erro JavaScript observado. Fluxos principais também em 375 px. |

A validação não mede aprendizagem humana, contraste completo ou acessibilidade com leitor de tela. Não houve celular físico nem migração real de um dispositivo com cache da fase 1.

## Evidência para a próxima etapa

1. Concluir o [reforço da aula 1](https://hills808.github.io/base-conhecimento-desenvolvimento/?visao=reforco&inicio=1).
2. Executar no editor duas versões diferentes sem ponto e vírgula. O editor identifica corretamente o problema.
3. Abrir Meu projeto e escolher **Treinar agora**. O reforço anterior aparece concluído e pede previsão de saída. O botão de retorno leva à aula.
4. Hoje funciona escolher **Tentar outra versão**, acertar e abrir **Meu projeto → Aplicar no editor**. O rascunho reapareceu intacto e passou depois da correção.

Produto e Fluxos priorizou essa interrupção por ocorrer no caminho de volta à prática. QA Jornada confirmou a diferença entre navegação e preservação de dados. Mentor Prático identificou o desencontro entre corrigir a sintaxe e prever uma saída. As verificações do navegador foram feitas pelo coordenador.

## Proposta de fase 2.1 para avaliação

| Situação | Comportamento a validar |
| --- | --- |
| Dois erros novos de compilação | Oferecer um trecho inédito para corrigir e executar. Começar por um ponto e vírgula ausente em outra mensagem. A ajuda é opcional. |
| Código compila e a saída diverge | Oferecer previsão de outra variante. Evitar reabrir um treino já concluído como se fosse a nova tarefa. |
| Recarregar ou restaurar backup | Retomar a tentativa em andamento e manter o histórico, o código livre e o último programa aprovado. |
| Concluir o reforço | Voltar ao editor da mesma aula com o rascunho preservado. Apenas uma execução correta encerra a dificuldade. Preservar os retornos de quem veio da formação ou revisão. |

**Como decidir se vale expandir.** Observar um iniciante diante de uma segunda falha semelhante, sem destaque inicial. Registrar se localizou o problema, corrigiu, executou e explicou o motivo sem ajuda, se usou pista ou se abandonou. Em seguida validar a regra de estoque com pedidos menores, iguais e maiores que o saldo. Esse teste com estudantes continua pendente.
