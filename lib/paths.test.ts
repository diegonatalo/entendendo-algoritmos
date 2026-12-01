import { describe, expect, it } from "vitest";
import { buildPath, formatCost, isPathEdge } from "@/lib/paths";

describe("buildPath", () => {
  it("sobe pelos pais do fim até o início", () => {
    expect(buildPath({ a: null, b: "a", c: "b" }, "c")).toEqual(["a", "b", "c"]);
  });

  it("devolve só o início quando o fim é o próprio início", () => {
    expect(buildPath({ a: null }, "a")).toEqual(["a"]);
  });
});

describe("isPathEdge", () => {
  const path = ["a", "b", "c"];

  it("aceita arestas consecutivas no sentido do caminho", () => {
    expect(isPathEdge(path, "a", "b")).toBe(true);
    expect(isPathEdge(path, "b", "c")).toBe(true);
  });

  it("recusa o sentido contrário, arestas fora do caminho e caminho vazio", () => {
    expect(isPathEdge(path, "b", "a")).toBe(false);
    expect(isPathEdge(path, "a", "c")).toBe(false);
    expect(isPathEdge(path, "c", "d")).toBe(false);
    expect(isPathEdge(null, "a", "b")).toBe(false);
  });
});

describe("formatCost", () => {
  it("mostra ∞ para custo infinito e o número nos demais casos", () => {
    expect(formatCost(Infinity)).toBe("∞");
    expect(formatCost(0)).toBe("0");
    expect(formatCost(-3)).toBe("-3");
  });
});
