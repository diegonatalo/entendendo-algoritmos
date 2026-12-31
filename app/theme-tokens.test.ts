import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The two themes come from color tokens (globals.css): each role is a `--color-*` variable in @theme, with its
// light value in the `html:not(.dark)` block. Components only use the token classes (text-primary-ink-400,
// fill-info-surface...). These tests keep the old pattern (raw Tailwind colors overridden class by class in the
// light theme) from coming back, and catch a token class with no definition.

const ROOT = path.resolve(import.meta.dirname, "..");
const CSS = readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
const DIRS = ["app", "components", "lib", "hooks"];

const HUES = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PROPS = "text|fill|stroke|bg|border|ring|outline|accent|from|to|via|decoration|shadow|divide|caret|placeholder";
const RAW_CLASS = new RegExp(String.raw`(?<![\w-])(?:[\w/\[\]&-]+:)*(?:${PROPS})-(?:${HUES})-\d{2,3}(?:/\d+)?(?![\w-])`, "g");
// arbitrary colors in a class: bg-[#34d399], text-[rgb(...)], [color:var(--color-emerald-400)]
const ARBITRARY_COLOR = /(?<![\w-])[\w:-]*\[(?:[\w-]+:)?(?:#[0-9a-fA-F]{3,8}|rgba?\(|oklch\(|var\(--color-(?:HUES)-)[^\]]*\]/g;
const ARBITRARY = new RegExp(ARBITRARY_COLOR.source.replace("HUES", HUES), "g");

const ROLES = "primary|step|pointer|danger|alert|info|extra|focus|brand|ink|chalk";
const TOKEN_CLASS = new RegExp(String.raw`(?<![\w-])(?:[\w/\[\]&-]+:)*(?:${PROPS})-((?:${ROLES})(?:-[a-z]+)?(?:-\d{2,3})?)(?:/\d+)?(?![\w-])`, "g");

// A plain hex is the same in both themes, so a chart line that shows up on ink fades on paper. Only the OG image
// (app/og) uses it, because it is drawn without CSS.
const HEX = /["'`]#[0-9a-fA-F]{3,8}["'`]/g;

const sourceFiles = (dir: string): string[] =>
  readdirSync(path.join(ROOT, dir), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name))
    .map((e) => path.join(e.parentPath, e.name));

const sources = () =>
  DIRS.flatMap(sourceFiles)
    .filter((file) => !file.includes(`${path.sep}og${path.sep}`))
    .map((file) => ({ file: path.relative(ROOT, file).replaceAll("\\", "/"), text: readFileSync(file, "utf8") }));

const findAll = (re: RegExp) =>
  sources().flatMap(({ file, text }) => [...text.matchAll(re)].map((m) => `${m[0]} (${file})`));

const lightBlocks = [...CSS.matchAll(/html:not\(\.dark\)([^{]*)\{([^}]*)\}/g)];
const defined = (name: string, css: string) => new RegExp(String.raw`--color-${name}:`).test(css);

describe("theme tokens", () => {
  it("has a single light block, with only variables", () => {
    expect(lightBlocks).toHaveLength(1);
    const [, selectorRest, body] = lightBlocks[0]!;
    expect(selectorRest.trim()).toBe("");
    const declarations = body!
      .split(";")
      .map((d) => d.replace(/\/\*[\s\S]*?\*\//g, "").trim())
      .filter(Boolean);
    expect(declarations.filter((d) => !d.startsWith("--") && d !== "color-scheme: light")).toEqual([]);
  });

  it("uses no raw Tailwind color in the components", () => {
    expect(findAll(RAW_CLASS)).toEqual([]);
  });

  it("uses no arbitrary color in a class", () => {
    expect(findAll(ARBITRARY)).toEqual([]);
  });

  it("uses no hex color in the components", () => {
    expect(findAll(HEX)).toEqual([]);
  });

  it("finds the token classes used in the code", () => {
    expect(findAll(TOKEN_CLASS).length).toBeGreaterThan(100);
  });

  it("defines every token class used in the code", () => {
    const names = new Set(sources().flatMap(({ text }) => [...text.matchAll(TOKEN_CLASS)].map((m) => m[1]!)));
    expect([...names].filter((name) => !defined(name, CSS))).toEqual([]);
  });

  it("gives the tokens that change with the theme a light value", () => {
    const light = lightBlocks[0]![2]!;
    const themed = [...CSS.matchAll(/--color-([\w-]+-(?:ink|mark|line)-\d+|[\w-]+-surface):/g)].map((m) => m[1]!);
    expect(themed.length).toBeGreaterThan(10);
    expect([...new Set(themed)].filter((name) => !defined(name, light))).toEqual([]);
  });
});
