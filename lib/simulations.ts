import { sequence } from "@/lib/generators";
import { greedyKnapsack, knapsack } from "@/lib/knapsack";
import { digitModel, recognizeDigit, WIDTH } from "@/lib/ocr";
import { greedyCoverage, optimalCoverage } from "@/lib/set-coverage";

// As simulações citadas nas explicações, com semente fixa, para qualquer pessoa refazer a conta.
// O teste ao lado roda cada uma e confere os números do texto. Nenhuma página usa este arquivo.

type Comparison = { runs: number; misses: number; worstRatio: number };

/** Cobertura de conjuntos: 8 itens e 6 conjuntos, cada item em cada conjunto com 40% de chance. */
export function simulateCoverage(runs = 1000, seed = 8): Comparison {
  const random = sequence(seed);
  const universe = Array.from({ length: 8 }, (_, i) => String(i));
  let done = 0;
  let misses = 0;
  let worstRatio = 1;

  while (done < runs) {
    const sets = Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [`c${i}`, universe.filter(() => random() < 0.4)]),
    );
    const optimal = optimalCoverage(universe, sets).solution;
    if (optimal === null) continue; // sorteio sem cobertura possível: não conta
    done++;
    const ratio = greedyCoverage(universe, sets).solution.length / optimal.length;
    if (ratio > 1) misses++;
    worstRatio = Math.max(worstRatio, ratio);
  }

  return { runs, misses, worstRatio };
}

/** Mochila de 10 kg e 5 itens, com pesos de 1 a 9 kg e valores de 1 a 50. */
export function simulateKnapsack(runs = 1000, seed = 9): Omit<Comparison, "worstRatio"> {
  const random = sequence(seed);
  const integer = (max: number) => 1 + Math.floor(random() * max);
  let misses = 0;

  for (let i = 0; i < runs; i++) {
    const items = Array.from({ length: 5 }, (_, j) => ({ name: String(j), weight: integer(9), value: integer(50) }));
    if (greedyKnapsack(items, 10).totalValue < knapsack(items, 10).totalValue) misses++;
  }

  return { runs, misses };
}

/** Acerto do OCR, em %, com `flips` pixels diferentes trocados no modelo de cada dígito. */
export function simulateOcr(flips: number, k: number, runsPerDigit = 1000, seed = 10): number {
  const random = sequence(seed);
  let hits = 0;

  for (let digit = 0; digit < 10; digit++) {
    for (let i = 0; i < runsPerDigit; i++) {
      const pixels = digitModel(digit);
      const flipped = new Set<number>();
      while (flipped.size < flips) flipped.add(Math.floor(random() * pixels.length));
      for (const p of flipped) pixels[p] = 1 - pixels[p];
      if (recognizeDigit(pixels, k).digit === digit) hits++;
    }
  }

  return (hits / (10 * runsPerDigit)) * 100;
}

/** Quantos dos 10 dígitos o OCR ainda reconhece com o modelo deslocado `dx` colunas (positivo: para a direita). */
export function simulateShiftedOcr(dx: number, k: number): number {
  const shift = (pixels: number[]) =>
    pixels.map((_, i) => {
      const source = (i % WIDTH) - dx;
      return source < 0 || source >= WIDTH ? 0 : pixels[i - dx];
    });
  return Array.from({ length: 10 }, (_, digit) => recognizeDigit(shift(digitModel(digit)), k).digit === digit).filter(Boolean).length;
}
