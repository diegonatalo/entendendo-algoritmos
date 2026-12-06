### 🧪 Testes

```bash
pnpm test
```

Usa [Vitest](https://vitest.dev). Os testes cobrem a lógica de todos os capítulos em `lib/` (ordenação, grafos, recursão, tabela hash, programação dinâmica), a lista de capítulos (rotas e metadados), os trechos de código mostrados nas páginas, que são executados e comparados com as funções reais, e os componentes das aulas, do menu e da landing (Testing Library). `app/theme-tokens.test.ts` garante que os componentes só usam os tokens de cor de `app/globals.css` e que cada token tem o tom do tema claro.

Para reexecutar ao salvar: `pnpm test:watch`. Com cobertura: `pnpm test:coverage`.
