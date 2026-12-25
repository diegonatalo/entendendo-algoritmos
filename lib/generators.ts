/** Gerador pseudoaleatório de 0 a 1: a mesma semente dá sempre a mesma sequência. */
export function sequence(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

// geradores de listas para comparar algoritmos; a lista "aleatória" usa uma semente fixa
// para dar sempre o mesmo resultado
export function randomList(n: number, seed = 42): number[] {
  const nextItem = sequence(seed);
  return Array.from({ length: n }, () => Math.floor(nextItem() * n * 10));
}

export const sortedList = (n: number): number[] =>
  Array.from({ length: n }, (_, i) => i + 1);

export const reversedList = (n: number): number[] =>
  Array.from({ length: n }, (_, i) => n - i);
