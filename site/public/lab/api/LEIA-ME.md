# Plantão de APIs do Curva Aberta

Este kit usa quatro chamados fictícios para repetir as três investigações no computador. A versão 1.0.0 aceita consultas locais, sem login, paginação ou dados externos.

## Antes de começar

Para quem já fez o primeiro pedido em [APIs do zero](https://hills808.github.io/base-conhecimento-desenvolvimento/?laboratorio=apis). Para começar sem instalar nada, abra o [plantão simulado](https://hills808.github.io/base-conhecimento-desenvolvimento/?laboratorio=plantao). Reserve cerca de 5 minutos para ler o guia e de 10 a 15 minutos para praticar cada caso.

Para usar os arquivos, instale o SDK .NET 10 e o Bruno. Extraia o ZIP. Abra um terminal na pasta que contém o arquivo Chamados.cs e confira a versão com `dotnet --version`. A aplicação pode precisar de internet na primeira preparação.

```sh
dotnet run --file Chamados.cs -- --urls http://127.0.0.1:5081
```

Espere o servidor indicar que está ouvindo na porta 5081. Deixe o terminal aberto. Ao terminar, pare o processo com Ctrl+C.

## Faça a primeira consulta

1. Abra a pasta **Bruno** como coleção no aplicativo. Ela contém o arquivo `bruno.json` e os seis pedidos. Não há token ou configuração de ambiente.
2. Antes de enviar **01-A**, tente prever quais itens pertencem à fila de abertos.
3. Confira o método GET e o endereço `http://127.0.0.1:5081/chamados?status=aberto`. O ponto de interrogação separa o caminho dos parâmetros. Envie o pedido.
4. Confira o status 200 e os IDs 101, 102 e 104 no corpo da resposta. O 103 foi excluído porque está fechado. Na aba de testes, confira as duas verificações.
5. Agora preveja o que muda ao adicionar `&categoria=rede`. Envie **01-B** e localize na resposta anterior o campo que explica a diferença.

## Vá além do roteiro

- Em **02-A** e **02-B**, mantenha o status e mude uma letra na categoria. Um dos testes espera 400. Explique por que uma mensagem de erro não deveria ser tratada como uma lista vazia.
- Em **03-A** e **03-B**, confira as entradas declaradas em `paths → /chamados → get → parameters` no arquivo OpenAPI. Compare com as propriedades em `components → schemas → Chamado`. Procure um registro capaz de contradizer a hipótese de filtro ativo.
- Duplique uma requisição antes de alterá-la. Crie um caso de controle com `?status=fechado`. Compare com `?status=fechado&prioridade=alta`. Esses dados bastam para demonstrar que a API aplicou o filtro? Atualize a expectativa na cópia do teste.
- Para encerrar, registre o pedido, a hipótese, as duas consultas, as respostas, uma limitação e a recomendação no caderno. Aponte onde a rota C# recebe os parâmetros.

O arquivo `openapi.json` descreve o contrato. O arquivo `caderno-api.md` serve de modelo para sua documentação. Os testes do Bruno validam os dados fixos da oficina. A bancada do site é independente do seu servidor e não recebe as mudanças que você fizer nele.

## Se algo der errado

- Se o terminal não reconhecer dotnet, confira se instalou o SDK e reabra o terminal.
- Se a conexão for recusada, confira a porta e se o processo ainda está rodando. Se a porta estiver ocupada, escolha outra porta local livre e ajuste o mesmo número nas URLs da coleção.
- Se a resposta tiver só uma frase, você pode estar executando a primeira versão da aula. Rode o Chamados.cs deste kit.
- Se o Bruno já estava aberto, confira se escolheu a coleção Plantão de APIs e o endereço de loopback. Use somente dados fictícios.

## Referências técnicas

Conferidas em 14/12/2026. A documentação é de leitura gratuita. As páginas de referência não são cursos e não têm duração ou certificado aplicável.

- [Bruno, criar uma requisição](https://docs.usebruno.com/get-started/bruno-basics/create-a-request) em inglês, para começar.
- [Bruno, testes de resposta](https://docs.usebruno.com/testing/tests/introduction) em inglês, para conferir status e corpo.
- [Microsoft Learn, aplicativos baseados em arquivo](https://learn.microsoft.com/pt-br/dotnet/core/sdk/file-based-apps) em português, para executar o exemplo local.
