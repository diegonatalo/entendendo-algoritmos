import {
  PivotStrategy,
  QuicksortNode,
  QuicksortResult,
} from "@/types/quicksort";

export function quicksort(
  input: number[],
  strategy: PivotStrategy = "middle",
): QuicksortResult {
  let comparisons = 0;

  function sort(list: number[], level: number): [QuicksortNode, number] {
    // caso base: listas vazias ou com um elemento já estão ordenadas
    if (list.length < 2) {
      return [{ list, sorted: list }, level];
    }

    const pivotIndex =
      strategy === "middle" ? Math.floor(list.length / 2) : 0;
    const pivot = list[pivotIndex];
    const remainder = list.filter((_, i) => i !== pivotIndex);
    comparisons += remainder.length;

    const smallerList = remainder.filter((n) => n <= pivot);
    const largerList = remainder.filter((n) => n > pivot);

    const [smallerOnes, smallerDepth] = sort(smallerList, level + 1);
    const [largerOnes, largerDepth] = sort(largerList, level + 1);

    return [
      {
        list,
        pivot,
        pivotIndex,
        smallerOnes,
        largerOnes,
        sorted: [...smallerOnes.sorted, pivot, ...largerOnes.sorted],
      },
      Math.max(smallerDepth, largerDepth),
    ];
  }

  const [root, depth] = sort(input, 1);
  return { root, isSorted: root.sorted, comparisons, depth };
}

/**
 * Só a contagem de comparações do `quicksort`, sem montar a árvore nem as listas ordenadas.
 * Faz as mesmas partições (mesmo pivô, mesma ordem), então o total é igual ao de
 * `quicksort(input, strategy).comparisons`, com bem menos cópias para listas grandes.
 */
export function countQuicksortComparisons(
  input: number[],
  strategy: PivotStrategy = "middle",
): number {
  let comparisons = 0;
  const pending: number[][] = [input];
  while (pending.length > 0) {
    const list = pending.pop()!;
    if (list.length < 2) continue;
    const pivotIndex = strategy === "middle" ? Math.floor(list.length / 2) : 0;
    const pivot = list[pivotIndex];
    comparisons += list.length - 1;
    const smaller: number[] = [];
    const larger: number[] = [];
    for (let i = 0; i < list.length; i++) {
      if (i === pivotIndex) continue;
      if (list[i] <= pivot) smaller.push(list[i]);
      else larger.push(list[i]);
    }
    pending.push(smaller, larger);
  }
  return comparisons;
}
