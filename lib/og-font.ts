// Fonte dos cartões de compartilhamento. O gerador de imagens só traz uma fonte regular e
// não lê woff2, então a Bricolage Grotesque em TTF fica no repositório (lib/fonts, licença
// OFL). Lida do disco, sem rede, a rota /og/[slug] é gerada no build em vez de rodar a cada
// pedido. A leitura é síncrona de propósito: com cacheComponents, uma espera de E/S no GET
// faz o Next desistir de pré-gerar alguns cartões e deixá-los dinâmicos.

import { readFileSync } from "node:fs";
import path from "node:path";

export type OgFont = { name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: "normal" };

const FAMILY = "Bricolage Grotesque";
const WEIGHTS = [400, 800] as const;

/** O arquivo TTF de um peso, relativo à raiz do projeto. */
export const ogFontFile = (weight: (typeof WEIGHTS)[number]): string =>
  path.join("lib", "fonts", `bricolage-grotesque-${weight}.ttf`);

const loadWeight = (weight: (typeof WEIGHTS)[number]): OgFont => {
  const file = readFileSync(path.join(process.cwd(), ogFontFile(weight)));
  const data = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
  return { name: FAMILY, data, weight, style: "normal" };
};

let cache: OgFont[] | null = null;

/** As fontes dos cartões, lidas uma vez do repositório. */
export const ogFonts = (): OgFont[] => {
  cache ??= WEIGHTS.map(loadWeight);
  return cache;
};

export const OG_FONT_FAMILY = FAMILY;
