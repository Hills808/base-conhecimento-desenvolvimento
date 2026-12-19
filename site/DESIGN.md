# Identidade visual do Curva Aberta

A trilha representa o que a pessoa já praticou e o que pode fazer em seguida. O C aberto e o sol do símbolo reaparecem no caminho até a bandeira. A paisagem muda com o tema. As aulas, a busca, os exercícios e o editor continuam legíveis sem depender das ilustrações.

## Marca e interface

- O desenho principal está em [favicon.svg](public/favicon.svg). O cabeçalho usa o vetor com o nome por extenso. Os PNGs de 32, 96, 192 e 512 px atendem aos atalhos e à instalação.
- [brand.css](src/brand.css) reúne as cores e sua aplicação nos dois temas. A cor de fundo inicial também aparece em [index.html](index.html) e no [manifesto](public/manifest.webmanifest) para evitar uma troca de cor no primeiro desenho da página.
- Manrope organiza os títulos, DM Sans identifica ações e textos de estudo e IBM Plex Mono diferencia código e resultados. As fontes são locais.
- As ilustrações ficam em [DeskArt](src/DeskArt.tsx), [LessonArt](src/LessonArt.tsx) e [images](src/images/). Elas não contêm instruções indispensáveis e ficam fora da árvore de acessibilidade.

| Uso | Claro | Escuro |
| --- | --- | --- |
| Página | `#f8f8fc` | `#12121f` |
| Superfícies | `#ffffff` | `#1e1d31` |
| Texto | `#211f3e` | `#f6f4ff` |
| Ações e links | `#5a43ce` | `#b6abff` |
| Texto sobre ação | `#ffffff` | `#201642` |
| Console | `#201e3d` | `#201e3d` |

## Decisões de experiência

1. A página inicial abre a atividade recomendada pelo plano e pelo progresso. Mostra três aulas próximas ou os casos de API, conforme o foco. A contagem considera aulas praticadas.
2. O menu e a busca compartilham títulos e rotas. As setas percorrem destinos e resultados. Esc fecha o painel e restaura o foco. O menu inclui a cópia do estudo e a guia opcional.
3. A trilha, o projeto e o plano usam ilustrações pequenas. Dentro das práticas, código, entradas e resultado recebem prioridade. A biblioteca reúne assuntos, busca e filtros.
4. Abaixo de 1440 px, a Furina começa em uma faixa própria enquanto estiver habilitada. A pessoa pode posicioná-la manualmente. A arte, a preferência de pausa e o armazenamento são preservados.
5. Em telas pequenas a paisagem aparece abaixo das ações. A interface respeita a preferência de movimento reduzido e evita transições entre cores que invertam o contraste do texto.

## Conferência antes de publicar

- Compilar a versão local e abrir a raiz com o prefixo `/base-conhecimento-desenvolvimento/`. Usar perfil de teste vazio e depois voltar com uma aula iniciada.
- Conferir os dois temas, o modo automático, a navegação por teclado e as vistas de celular, tablet e computador. Testar também o plano de APIs, o editor e o simulador.
- Abrir Explorar com as setas e em seguida a busca por Ctrl+K. Esc precisa devolver o foco ao botão Explorar. Buscar pelos nomes do menu e abrir o primeiro resultado com Enter.
- Ativar a Furina em 320, 390 e 768 px. Conferir se os links da trilha e do rodapé recebem o toque, se a dica abre e se é possível pausar e arrastar.
- Exportar e combinar uma cópia de teste. Preparar o modo offline, rodar C# com conexão uma vez e depois repetir a execução sem rede.

## Referências metodológicas

- [MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development): separa primeiros passos, fundamentos e extensões, com exercícios e desafios.
- [The Odin Project — Foundations](https://www.theodinproject.com/paths/foundations/courses/foundations): liga aulas a projetos e só depois abre caminhos de especialização.
- [Khan Academy — Course and Unit Mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery): torna o progresso verificável por habilidades e unidades.
- [Nielsen Norman Group — Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/): apresenta o essencial na decisão inicial e deixa detalhes para a etapa seguinte.

As referências orientam a organização do aprendizado. A composição visual, o conteúdo, a numeração e a linguagem foram desenhados para esta base.
