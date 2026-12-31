import { describe, expect, it } from "vitest";
import { formatCount, formatDecimal, formatList } from "@/lib/format";

describe("formatDecimal", () => {
  it("usa vírgula e só as casas que o número tem", () => {
    expect(formatDecimal(1.5)).toBe("1,5");
    expect(formatDecimal(-0.25)).toBe("-0,25");
    expect(formatDecimal(1000)).toBe("1000");
  });

  it("com a quantidade de casas, arredonda e completa com zeros", () => {
    expect(formatDecimal(1, 2)).toBe("1,00");
    expect(formatDecimal(3.6055, 1)).toBe("3,6");
  });

  it("não mostra o erro do ponto flutuante", () => {
    expect(formatDecimal(0.1 + 0.2)).toBe("0,3");
  });
});

describe("formatCount", () => {
  it("só o 1 fica no singular", () => {
    expect([0, 1, 2].map((n) => formatCount(n, "novo", "novos"))).toEqual(["0 novos", "1 novo", "2 novos"]);
  });
});

describe("formatList", () => {
  it("separa inteiros por vírgula e listas com decimais por ponto e vírgula", () => {
    expect(formatList([3, 1, 2])).toBe("3, 1, 2");
    expect(formatList([0.1, 2])).toBe("0,1; 2");
    expect(formatList([])).toBe("");
  });
});
