import { describe, expect, it } from "vitest";
import { countQuicksortComparisons, quicksort } from "@/lib/quicksort";
import { randomList, reversedList, sortedList } from "@/lib/generators";

describe("countQuicksortComparisons", () => {
  const inputs = [[], [1], [2, 1], [5, 3, 8, 1, 9, 2, 7], [4, 4, 4, 1, 1], randomList(200), sortedList(300), reversedList(300)];

  it("dá o mesmo total do quicksort completo, nas duas escolhas de pivô", () => {
    for (const input of inputs) {
      expect(countQuicksortComparisons(input, "middle")).toBe(quicksort(input, "middle").comparisons);
      expect(countQuicksortComparisons(input, "first")).toBe(quicksort(input, "first").comparisons);
    }
  });

  it("chega a n(n-1)/2 com pivô no primeiro numa lista já ordenada", () => {
    expect(countQuicksortComparisons(sortedList(1000), "first")).toBe((1000 * 999) / 2);
  });

  it("não altera a lista recebida", () => {
    const input = [3, 1, 2];
    countQuicksortComparisons(input);
    expect(input).toEqual([3, 1, 2]);
  });
});
