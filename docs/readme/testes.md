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
