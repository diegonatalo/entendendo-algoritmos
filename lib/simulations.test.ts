import { describe, expect, it, vi } from "vitest";
import { EXPLANATIONS } from "@/lib/explanations";
import { formatDecimal } from "@/lib/format";
import { simulateCoverage, simulateKnapsack, simulateOcr, simulateShiftedOcr } from "@/lib/simulations";

vi.mock("server-only", () => ({}));

const text = (key: keyof typeof EXPLANATIONS) => JSON.stringify(EXPLANATIONS[key]);

describe("os números de simulação citados nas aulas saem de lib/simulations.ts", () => {
  it("cobertura de conjuntos", () => {
    const { runs, misses, worstRatio } = simulateCoverage();
    expect(text("greedyAlgorithm")).toContain(`simulação com ${runs.toLocaleString("pt-BR")} instâncias`);
    expect(text("greedyAlgorithm")).toContain(
      `mais conjuntos que o ótimo em ${misses} delas e nunca passou de ${formatDecimal(worstRatio, 2)} vez`,
    );
  });

  it("mochila", () => {
    const { runs, misses } = simulateKnapsack();
    expect(text("dynamicProgramming")).toContain(`simulação com ${runs.toLocaleString("pt-BR")} mochilas`);
    expect(text("dynamicProgramming")).toContain(`ficou abaixo do ótimo em ${misses}.`);
  });

  it("OCR", () => {
    const rate = (flips: number) => `${formatDecimal(simulateOcr(flips, 5), 1)}%`;
    expect(simulateOcr(1, 5)).toBe(100);
    expect(text("ocrKnn")).toContain(
      `100% de acerto com 1 pixel trocado, ${rate(2)} com 2, ${rate(3)} com 3, ${rate(4)} com 4, ${rate(6)} com 6 e ${rate(8)} com 8`,
    );
    const byK = Array.from({ length: 9 }, (_, i) => simulateOcr(6, i + 1));
    expect(text("ocrKnn")).toContain(
      `entre ${formatDecimal(Math.min(...byK), 1)}% e ${formatDecimal(Math.max(...byK), 1)}% com 6 pixels`,
    );
  });

  it("OCR com o dígito deslocado", () => {
    expect(simulateShiftedOcr(0, 5)).toBe(10);
    expect(simulateShiftedOcr(1, 5)).toBe(0);
    expect(text("ocrKnn")).toContain(
      `para a direita, nenhum dos 10 dígitos foi reconhecido; para a esquerda, só ${simulateShiftedOcr(-1, 5)} (k = 5)`,
    );
  });
});
