### 🧩 Adicionando um algoritmo novo

1. **Função:** crie `lib/meu-algoritmo.ts`, uma função pura que devolve o resultado e uma lista de passos, e os tipos em `types/meu-algoritmo.ts`.
2. **Página:** crie a aula em `components/lessons/meu-algoritmo.tsx`, com `LessonPage` e `LessonHeader` (`components/lesson-layout.tsx`), e a rota `app/app/meu-algoritmo/page.tsx` (use uma aula parecida como modelo) para desenhar os passos.
3. **Registro:** acrescente a página em `lib/chapters.ts` com número do capítulo, título, rota (`/app/meu-algoritmo`) e descrição. Menu, home, sitemap e imagem de compartilhamento saem dessa lista.
4. **Título da aba:** no `page.tsx`, exporte `metadata = pageMetadata("/app/meu-algoritmo")` (`lib/metadata.ts`), que lê título e descrição de `chapters.ts`.
5. **Conteúdo:** acrescente os textos Simples e Técnico em `lib/explanations/chNN.ts` e o trecho de código em `lib/codes/chNN.ts` (do capítulo da página), e passe `<LessonExplanation id="..." code="..." />` para a aula no `page.tsx`. A explicação é lida no servidor, então vai no HTML e não pesa no JavaScript das outras páginas.
6. **Confira:** rode `pnpm lint`, `npx tsc --noEmit`, `pnpm test` e `pnpm build`.
