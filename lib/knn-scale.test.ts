import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { INTENSITIES, pointStyle } from "@/lib/knn-scale";

const CSS = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");
const [darkCss, lightCss] = [CSS.slice(0, CSS.indexOf("html:not(.dark)")), CSS.slice(CSS.indexOf("html:not(.dark)"))];
const token = (css: string, name: string) => css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6})`))![1];

// amber-500 do Tailwind (o token step-500), convertido de oklch para sRGB
const AMBER = "#fe9a00";

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number[], b: number[]) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
const over = (front: string, back: string, opacity: number) =>
  channels(front).map((c, i) => c * opacity + channels(back)[i] * (1 - opacity));

describe.each([
  ["escuro", darkCss],
  ["claro", lightCss],
])("número dentro do ponto da regressão, tema %s", (_theme, css) => {
  const text = { light: token(css, "zinc-50"), muted: token(css, "zinc-300"), dark: token(darkCss, "ink") };

  it.each([false, true])("tem 4,5:1 em todas as intensidades (esmaecido: %s)", (dimmed) => {
    for (const [level] of INTENSITIES.entries()) {
      const style = pointStyle(level, 0, INTENSITIES.length - 1, dimmed);
      const circle = over(AMBER, token(css, "zinc-950"), style.opacity);
      expect(contrast(channels(text[style.text]), circle), `faixa ${level}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("pointStyle", () => {
  it("vai da faixa mais fraca à mais forte, sem voltar", () => {
    const opacities = Array.from({ length: 101 }, (_, value) => pointStyle(value, 0, 100, false).opacity);
    expect(opacities[0]).toBe(INTENSITIES[0]);
    expect(opacities[100]).toBe(INTENSITIES.at(-1));
    expect(opacities).toEqual([...opacities].sort((a, b) => a - b));
    expect(new Set(opacities)).toEqual(new Set(INTENSITIES));
  });
});
