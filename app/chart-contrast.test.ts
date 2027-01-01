import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EDGE_STROKE } from "@/components/graph-view";

// axe does not measure charts. Every line, outline and point of a chart needs 3:1 against the page and against
// the card, in both themes (WCAG 1.4.11): here the stroke tokens are collected from the code and measured.

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
const CSS = read("app/globals.css");
const LIGHT_AT = CSS.indexOf("html:not(.dark)");

type Colors = Record<string, string>;
const colors = (css: string): Colors =>
  Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));

const TAILWIND = colors(read("node_modules/tailwindcss/theme.css"));
const DARK = { ...TAILWIND, ...colors(CSS.slice(0, LIGHT_AT)) };
const LIGHT = { ...DARK, ...colors(CSS.slice(LIGHT_AT)) };

/** The color as linear sRGB, from the two formats in use: #rrggbb and Tailwind's oklch(). */
function linear(theme: Colors, name: string): number[] {
  const value = theme[name];
  if (!value) throw new Error(`No color --color-${name}`);
  const reference = value.match(/^var\(--color-([\w-]+)\)$/);
  if (reference) return linear(theme, reference[1]!);
  if (value.startsWith("#")) {
    return [1, 3, 5]
      .map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  }
  const [, lightness, chroma, hue] = value.match(/^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/)!.map(Number);
  const l = lightness! / 100;
  const a = chroma! * Math.cos((hue! * Math.PI) / 180);
  const b = chroma! * Math.sin((hue! * Math.PI) / 180);
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ].map((c) => Math.min(1, Math.max(0, c)));
}

const luminance = (theme: Colors, name: string) => {
  const [r, g, b] = linear(theme, name);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

function contrast(theme: Colors, a: string, b: string): number {
  const [low, high] = [luminance(theme, a), luminance(theme, b)].sort((x, y) => x - y);
  return (high! + 0.05) / (low! + 0.05);
}

const sources = ["components", "lib"].flatMap((dir) =>
  readdirSync(path.join(ROOT, dir), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name))
    .map((e) => readFileSync(path.join(e.parentPath, e.name), "utf8")),
);

// stroke-zinc-600 to 900 stay out: grid lines, frames and the outline of nodes that are named in text.
// stroke-primary-950 is the logo drawn over the brand green.
// ring- is the outline of the cells, nodes and legends. One with opacity (ring-primary-400/15) is only a glow.
const COLORED = /(?<![\w-])(?:stroke|ring)-((?:primary|step|pointer|danger|alert|info|extra|brand)(?:-[a-z]+)?(?:-\d{2,3})?|zinc-[45]00)(?![\w/-])/g;
const strokes = [...new Set(sources.flatMap((text) => [...text.matchAll(COLORED)].map((m) => m[1]!)))].filter(
  (name) => name !== "primary-950",
);

describe.each([
  ["dark", DARK],
  ["light", LIGHT],
])("chart lines and points, %s theme", (_theme, theme) => {
  it("finds the strokes used in the code", () => {
    expect(strokes).toEqual(expect.arrayContaining(["primary-line-400", "step-line-400", "info-line-400"]));
  });

  it("have 3:1 against the page and the card", () => {
    const low = strokes.flatMap((name) =>
      ["zinc-950", "zinc-900"]
        .map((background) => ({ name, background, ratio: contrast(theme, name, background) }))
        .filter(({ ratio }) => ratio < 3)
        .map(({ background, ratio }) => `${name} on ${background}: ${ratio.toFixed(2)}`),
    );
    expect(low).toEqual([]);
  });

  it.each(Object.entries(EDGE_STROKE))("the %s edge of a graph has 3:1", (_tone, className) => {
    expect(contrast(theme, className.replace("stroke-", ""), "zinc-950")).toBeGreaterThanOrEqual(3);
  });
});
