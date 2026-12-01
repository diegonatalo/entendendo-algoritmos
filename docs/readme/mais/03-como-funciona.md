### 🧠 Como funciona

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

<br />
