<!-- Arquivo gerado pelo readme-kit. Não edite aqui: altere docs/readme/ e rode "readme-kit build". -->
<div align="center">

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner.svg" /><img src="docs/assets/banner-light.svg" alt="Entendendo Algoritmos: Veja os algoritmos acontecendo. Stack: Next.js 16, React 19, TypeScript 6, Tailwind CSS 4" width="100%" /></picture>

<a href="https://entendendo-algoritmos.vercel.app"><img src="docs/assets/btn-demo.svg" alt="Abrir o app ↗" height="46" /></a>

[![CI](https://github.com/diegonatalo/entendendo-algoritmos/actions/workflows/ci.yml/badge.svg)](https://github.com/diegonatalo/entendendo-algoritmos/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?style=flat-square&logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript_6-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![Abrir o app](https://img.shields.io/badge/abrir_o_app-entendendo--algoritmos.vercel.app-10b981?style=flat-square&logo=vercel&logoColor=white)
![Sem backend](https://img.shields.io/badge/roda_no_navegador-10b981?style=flat-square)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-16a34a?style=flat-square)

<a href="#demonstração">Demonstração</a> · <a href="#como-funciona">Como funciona</a> · <a href="#rodando-localmente">Rodando localmente</a> · <a href="#próximos-passos">Próximos passos</a>

<br />

<img src="docs/assets/shot-01.svg" alt="Explicação técnica do quicksort aberta, com as seções Como funciona, Por que está correto, Custo e Detalhes e limites" width="100%" />
<br />
<sub><b>Explicação técnica</b>: como funciona, custo e limites.</sub>

</div>

## Sobre

Visualizações interativas, passo a passo, com explicação simples ou técnica, código para copiar e tema claro ou escuro.

> [!NOTE]
> Projeto independente, inspirado no livro *Entendendo Algoritmos* (*Grokking Algorithms*), de
> Aditya Bhargava. Não tem vínculo com o livro nem com o autor e não reproduz o texto dele.
> Os capítulos 1 a 11 servem de roteiro, e as explicações foram escritas para o app.

### Sobre o conteúdo

- **Alguns exemplos seguem os do livro:** a rede de amigos da busca em largura, os grafos de Dijkstra
  (o caminho e a troca do livro pelo piano), os dois exemplos de dividir para conquistar, as estações
  de rádio e as aulas do algoritmo guloso, a mochila, o roteiro de Londres e a subcadeia comum.
- **Outros dados são inventados.** As frutas, os pães da padaria, as notas dos filmes, as
  mensagens do filtro de spam e as cidades do caixeiro-viajante foram criados para ilustrar.
- **Clareza antes de desempenho.** Algumas implementações são simples de propósito (a busca em
  largura usa uma lista no lugar de um `Set`). Os textos técnicos dizem onde o custo real difere.
- **Feito com apoio de IA.** As explicações e os trechos de código foram escritos com ajuda do
  [Claude](https://claude.com/claude-code) e conferidos por scripts de verificação rodados durante o
  desenvolvimento. Esses scripts **não estão no repositório**; as simulações citadas nas aulas
  estão, com semente fixa, em `lib/simulations.ts`. Se achar um erro, abra uma *issue*.

> [!NOTE]
> Limitações conhecidas: o capítulo 11 é só texto, os grafos das páginas são fixos e não há exercícios
> com correção.

**Stack:** Next.js 16 · React 19 · TypeScript 6 · Tailwind CSS 4 · ESLint 9 · pnpm 11

## Destaques

- **Algoritmos como funções puras.** Cada algoritmo em `lib/` devolve o resultado e a lista de passos; a página só desenha o que a função devolveu.
- **Código testado de verdade.** Os trechos mostrados nas páginas são executados nos testes e comparados com as funções reais.
- **Uma lista única de páginas.** `lib/chapters.ts` alimenta o menu, a home, os títulos, o sitemap e as imagens de compartilhamento.
- **Texto lido no servidor.** As explicações vão no HTML e cada página leva só o próprio texto, sem pesar no JavaScript das outras.
- **Estático e sem backend.** Sem banco nem conta: todas as páginas saem estáticas no build, e só a escolha do tema fica no navegador.

## Funcionalidades

- **Passo a passo.** Na maioria das páginas, avance e volte em cada decisão do algoritmo, com legenda de cores e uma mensagem explicando a conta daquele passo.
- **Seus próprios dados.** Digite listas, palavras, chaves ou mensagens e veja o resultado mudar na hora. Os grafos são fixos.
- **Duas explicações por página.** **Simples** usa uma analogia. **Técnica** traz como funciona, por que está correto, o custo (Big O) e os limites. Vêm recolhidas.
- **Código de cada algoritmo.** Trecho enxuto em JavaScript, com botão de copiar, logo abaixo da explicação.
- **29 páginas em 11 capítulos.** Na ordem do livro, do Big O ao KNN, com um menu lateral que agrupa por capítulo.
- **Tema claro e escuro.** Segue o sistema na primeira visita e guarda a sua escolha.
- **Feito para o celular.** Menu em gaveta, gráficos que rolam para o lado e botões de tamanho confortável para toque.
- **Cartão de compartilhamento.** Cada página tem imagem própria nas tags Open Graph, então o link aparece bonito no chat.

## Demonstração

<div align="center">

<img src="docs/assets/shot-02.svg" alt="Árvore de recursão do quicksort com o pivô destacado em cada lista" width="100%" />
<br />
<sub><b>Quicksort</b>: a árvore de recursão, com o pivô em cada nível.</sub>

<br />

<img src="docs/assets/shot-03.svg" alt="Grafo do algoritmo de Dijkstra com o caminho mais barato em verde e a tabela de custos" width="100%" />
<br />
<sub><b>Dijkstra</b>: o caminho mais barato e a tabela de custos.</sub>

<br />

<img src="docs/assets/shot-04.svg" alt="Tabela da mochila da programação dinâmica totalmente preenchida" width="100%" />
<br />
<sub><b>Programação dinâmica</b>: a tabela da mochila, célula por célula.</sub>

<br />

<img src="docs/assets/shot-05.svg" alt="Busca binária no celular, com os cartões de resultado empilhados Menu lateral em gaveta no celular, com os capítulos agrupados" width="100%" />
<br />
<sub><b>No celular</b>: resultado empilhado e menu em gaveta.</sub>

</div>

## Como funciona

| Conceito | Regra |
|---|---|
| **Algoritmo** | Cada um é uma função pura em `lib/` que devolve o resultado e, quando faz sentido, a lista de passos. |
| **Página** | Só desenha o que a função devolveu. Os botões de passo movem um índice nessa lista. |
| **Registro de páginas** | `lib/chapters.ts` é a lista única: o menu, a home, os títulos, o sitemap e as imagens de compartilhamento leem dela. |
| **Textos e código** | Ficam em `lib/explanations/` e `lib/codes/`, um arquivo por capítulo, e são lidos no servidor pelo `page.tsx` de cada aula: cada página leva só o próprio texto. |

<details>
<summary><b>Ver as 29 páginas por capítulo</b></summary>

<br />

| Cap. | Tema | Páginas |
| :-: | :-- | :-- |
| **1** | Introdução | Busca binária · Notação Big O |
| **2** | Ordenação por seleção | Arrays e listas encadeadas · Ordenação por seleção |
| **3** | Recursão | Recursão (fatorial e pilha de chamadas) · Caixas dentro de caixas |
| **4** | Quicksort | Dividir para conquistar · Quicksort · Quicksort × mesclagem · Constantes escondidas |
| **5** | Tabelas hash | Tabelas hash · Usos da tabela hash (duplicatas e cache) |
| **6** | Busca em largura | Busca em largura · Ordenação topológica |
| **7** | Algoritmo de Dijkstra | Dijkstra · Bellman-Ford · Dijkstra: livro por piano |
| **8** | Algoritmos gulosos | Calendário de aulas · Algoritmo guloso (cobertura de conjuntos) · Caixeiro-viajante |
| **9** | Programação dinâmica | Programação dinâmica (mochila) · Roteiro em Londres · Subcadeia comum |
| **10** | K-vizinhos mais próximos | KNN · KNN: regressão · Recomendação de filmes · OCR com KNN · Filtro de spam (Naive Bayes) |
| **11** | Próximos passos | Resumo dos assuntos para estudar depois (só texto) |

</details>

## Rodando localmente

Requer [Node.js](https://nodejs.org) 24 ou mais novo e [pnpm](https://pnpm.io).

```bash
git clone https://github.com/diegonatalo/entendendo-algoritmos.git
cd entendendo-algoritmos
pnpm install
pnpm dev        # http://localhost:3000
```

| Comando | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento com recarga automática |
| `pnpm build` | Gera o build de produção (todas as páginas saem estáticas) |
| `pnpm start` | Serve o build de produção |
| `pnpm lint` | Roda o ESLint |
| `pnpm exec tsc --noEmit` | Confere os tipos do TypeScript |
| `pnpm test` | Testes unitários (Vitest) |
| `pnpm test:e2e` | Testes de ponta a ponta (Playwright) contra o build de produção |

### Variáveis de ambiente

Nenhuma é obrigatória.

| Variável | Descrição | Se não definir |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Endereço público do site, usado nos links absolutos de Open Graph, sitemap e robots. | Usa `https://entendendo-algoritmos.vercel.app` (`lib/site.ts`). |

```ini
NEXT_PUBLIC_SITE_URL=https://seu-dominio.com
```

### Testes

```bash
pnpm test
```

Usa [Vitest](https://vitest.dev). Os testes cobrem a lógica de todos os capítulos em `lib/` (ordenação, grafos, recursão, tabela hash, programação dinâmica), a lista de capítulos (rotas e metadados), os trechos de código mostrados nas páginas, que são executados e comparados com as funções reais, e os componentes das aulas (inclusive o anúncio dos resultados para leitor de tela), do menu e da landing (Testing Library). `app/theme-tokens.test.ts` garante que os componentes só usam os tokens de cor de `app/globals.css` e que cada token tem o tom do tema claro. `app/chart-contrast.test.ts` mede o contraste das linhas dos gráficos e dos contornos de gráficos, células e legendas com o fundo (3:1), nos dois temas.

Para reexecutar ao salvar: `pnpm test:watch`. Com cobertura: `pnpm test:coverage`.

Os testes de ponta a ponta (`e2e/`) usam [Playwright](https://playwright.dev), só no Chromium e contra o build de produção:

```bash
pnpm exec playwright install chromium
pnpm test:e2e
```

Eles abrem a landing, a lista de capítulos e todas as aulas sem erros no console, seguem a lista até uma aula, conferem o redirecionamento dos endereços antigos, o tema depois de recarregar, a 404 com a sugestão de página parecida e as imagens `/og/<slug>` (PNG). Pelo teclado, rodam a busca binária (as tentativas e o resultado, achando e não achando o alvo) e avançam e voltam os passos da recursão, e digitam as constantes do Big O com vírgula e com ponto.

Também passam o [axe](https://github.com/dequelabs/axe-core) (WCAG 2.1, níveis A e AA) na landing, na lista, na 404 e em todas as aulas, ao abrir e com o resultado na tela, nos temas claro e escuro, e conferem essas telas a 320 px sem rolagem lateral, também com textos longos digitados, e o skip link. Uma aula nova precisa de uma ação em `e2e/a11y.spec.ts` que mostre o resultado.

## Estrutura

<details>
<summary>Ver a árvore de pastas</summary>

```text
app/
├── page.tsx             landing (/)
├── app/<rota>/page.tsx  uma pasta por página, em /app (busca-binaria, quicksort, dijkstra…)
├── og/[slug]/route.tsx  imagem de compartilhamento (1200×630) de cada página, gerada no build
├── sitemap.ts           sitemap.xml: a home e as páginas de lib/chapters.ts
├── robots.ts            robots.txt: libera tudo e aponta para o sitemap
├── not-found.tsx        página 404 com sugestão de páginas parecidas
├── globals.css          tokens de cor dos dois temas (@theme e o bloco do tema claro)
└── icon.svg, favicon.ico, apple-icon.png
components/              menu lateral, explicação Simples/Técnica, bloco de código, botão de tema
└── lessons/             uma aula por página, com o desenho de cada passo
hooks/                   tema (use-theme) e preferência por menos movimento
lib/
├── <algoritmo>.ts       algoritmos puros em TypeScript (devolvem o resultado e cada passo)
├── chapters.ts          lista única de páginas: menu, home, títulos e sitemap leem daqui
├── codes/               trechos de código mostrados nas páginas, um arquivo por capítulo
├── explanations/        textos Simples e Técnico de cada página, um arquivo por capítulo
├── metadata.ts          título, descrição e tags Open Graph de cada rota
├── fonts/               fonte TTF dos cartões de compartilhamento (Bricolage Grotesque, OFL)
├── site.ts              endereço público e nome do site
├── input.ts             leitura e geração das listas de números dos formulários
├── format.ts            números com vírgula decimal
└── simulations.ts       simulações citadas nas aulas, com semente fixa
types/                   tipos dos resultados de cada algoritmo
e2e/                     testes Playwright: navegação, aulas pelo teclado e acessibilidade (axe)
docs/readme/             fontes deste README (o README.md é gerado a partir delas)
docs/assets/             SVGs gerados para o README (banner claro e escuro, capturas, botão)
docs/img/                banner e capturas de tela deste README
```

</details>

## Adicionando um algoritmo novo

1. **Função:** crie `lib/meu-algoritmo.ts`, uma função pura que devolve o resultado e uma lista de passos, e os tipos em `types/meu-algoritmo.ts`.
2. **Página:** crie a aula em `components/lessons/meu-algoritmo.tsx`, com `LessonPage` e `LessonHeader` (`components/lesson-layout.tsx`), e a rota `app/app/meu-algoritmo/page.tsx` (use uma aula parecida como modelo) para desenhar os passos.
3. **Registro:** acrescente a página em `lib/chapters.ts` com número do capítulo, título, rota (`/app/meu-algoritmo`) e descrição (e `textOnly: true` se for só de leitura). Menu, home, sitemap e imagem de compartilhamento saem dessa lista.
4. **Título da aba:** no `page.tsx`, exporte `metadata = pageMetadata("/app/meu-algoritmo")` (`lib/metadata.ts`), que lê título e descrição de `chapters.ts`.
5. **Conteúdo:** acrescente os textos Simples e Técnico em `lib/explanations/chNN.ts` e o trecho de código em `lib/codes/chNN.ts` (do capítulo da página), e passe `<LessonExplanation id="..." code="..." />` para a aula no `page.tsx`. A explicação é lida no servidor, então vai no HTML e não pesa no JavaScript das outras páginas.
6. **Testes:** compare o trecho com a função real em `lib/codes/codes.test.ts` e diga, em `e2e/a11y.spec.ts`, como mostrar o resultado da aula. Sem os dois, os testes falham.
7. **Confira:** rode `pnpm lint`, `npx tsc --noEmit`, `pnpm test` e `pnpm build`.

## Seus dados

Não há backend, banco de dados nem conta de usuário. O que você digita fica na página e some ao
recarregar. A única coisa guardada no navegador é a escolha do tema (`localStorage`, chave `entendendo-algoritmos:theme:v1`).

## Deploy

O app é publicado na Vercel, em <https://entendendo-algoritmos.vercel.app>. Como é um projeto
Next.js sem backend, todas as páginas saem estáticas no build. O `vercel.json` só limita o deploy
automático à `main`; os PRs passam pelo CI (lint, testes e build) no GitHub Actions.

> [!NOTE]
> Ao mudar de domínio, defina `NEXT_PUBLIC_SITE_URL` antes do build. Sem isso, os cartões de
> compartilhamento, o sitemap e o `robots.txt` continuam apontando para o endereço antigo.

## Próximos passos

- [ ] Páginas interativas para os assuntos do capítulo 11 (árvore binária de busca, índice invertido, filtro de Bloom).
- [ ] Editar nós e arestas dos grafos, hoje fixos.
- [ ] Capturas das páginas também no tema claro (o banner claro já existe).

## Créditos e licença

- Inspirado no livro *Entendendo Algoritmos* (*Grokking Algorithms*), de Aditya Bhargava.
- Tipografia [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Inter](https://fonts.google.com/specimen/Inter) e [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), todas sob a licença SIL Open Font License e carregadas com `next/font`.
- Distribuído sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE).

<br />

<div align="center">
<sub>Feito com 💚 para quem aprende melhor vendo as coisas acontecerem.<br />
© 2026 Diego Natalo · <a href="https://diegonatalo.dev">Portfólio</a> · <a href="https://www.linkedin.com/in/diegonatalo/">LinkedIn</a> · <a href="https://github.com/diegonatalo">GitHub</a></sub>
</div>
