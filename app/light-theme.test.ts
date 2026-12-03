import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The light theme is built by overriding colored classes one by one in globals.css (see the "tema claro" block).
// A new light text color or dark fill used in a component would render without contrast on the light background
// and nothing would warn. This test lists the colored classes used in the code and requires a light pair for the
// ones that need it.

const ROOT = path.resolve(import.meta.dirname, "..");
const CSS = readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
const DIRS = ["app", "components", "lib", "hooks"];

const HUES = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const CLASS = new RegExp(String.raw`(?<![\w-])((?:[\w/-]+:)*)(text|fill|stroke|bg)-(${HUES})-(\d{2,3})(?![\w/-])`, "g");

// Dark fills used as text on bright nodes (path and current step); they keep their contrast in both themes.
const TEXT_ON_BRIGHT = new Set(["fill-emerald-950", "fill-amber-950"]);

const sourceFiles = (dir: string): string[] =>
  readdirSync(path.join(ROOT, dir), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name))
    .map((e) => path.join(e.parentPath, e.name));

const needsLightPair = (property: string, shade: number, base: string): boolean => {
  if (TEXT_ON_BRIGHT.has(base)) return false;
  // Light text, SVG text and strokes become dark; dark backgrounds and node fills become light.
  if (["text", "fill", "stroke"].includes(property) && shade <= 400) return true;
  return ["bg", "fill"].includes(property) && shade >= 800;
};

const escapeClass = (name: string) => name.replace(/[:/]/g, (c) => `\\${c}`);

const lightRules = CSS.split("\n").filter((line) => line.startsWith("html:not(.dark)")).join("\n");

const hasLightPair = (name: string) =>
  new RegExp(`\\.${escapeClass(name).replace(/[\\[\]().]/g, "\\$&")}(?![\\w-])`).test(lightRules);

const usedClasses = () => {
  const found = new Map<string, string>();
  for (const file of DIRS.flatMap(sourceFiles)) {
    for (const [name, , property, hue, shade] of readFileSync(file, "utf8").matchAll(CLASS)) {
      if (needsLightPair(property!, Number(shade), `${property}-${hue}-${shade}`) && !found.has(name)) {
        found.set(name, path.relative(ROOT, file).replaceAll("\\", "/"));
      }
    }
  }
  return found;
};

describe("light theme", () => {
  it("finds the colored classes used in the code", () => {
    expect(usedClasses().size).toBeGreaterThan(10);
  });

  it("gives every light text color and dark fill a pair in the light theme", () => {
    const missing = [...usedClasses()].filter(([name]) => !hasLightPair(name)).map(([name, file]) => `${name} (${file})`);
    expect(missing).toEqual([]);
  });
});
