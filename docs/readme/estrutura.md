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