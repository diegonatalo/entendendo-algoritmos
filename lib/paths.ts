// Ajudantes de caminho em grafos, usados pelas buscas (largura, Dijkstra, Bellman-Ford) e pelas aulas.

/** Monta o caminho do início até `end` subindo pelos pais (o início tem pai `null`). */
export function buildPath(parents: Record<string, string | null>, end: string): string[] {
  const path: string[] = [];
  for (let node: string | null = end; node !== null; node = parents[node] ?? null) {
    path.unshift(node);
  }
  return path;
}

/** Diz se a aresta `from → to` faz parte do caminho, na ordem em que ele é percorrido. */
export function isPathEdge(path: string[] | null | undefined, from: string, to: string): boolean {
  if (!path) return false;
  const i = path.indexOf(from);
  return i !== -1 && path[i + 1] === to;
}

/** Custo para exibir: ∞ quando ainda não há caminho conhecido. */
export const formatCost = (cost: number): string => (cost === Infinity ? "∞" : String(cost));
