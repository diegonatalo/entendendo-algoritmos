import { describe, expect, it } from "vitest";
import { chapters } from "@/lib/chapters";
import { pageMetadata } from "@/lib/metadata";
import { LANDING_OG_SLUG, ogImagePath, ogSlugs } from "@/lib/og";

// a rota app/og/[slug] só gera as imagens de ogSlugs(); qualquer outro caminho dá 404
const generated = new Set(ogSlugs().map(ogImagePath));

const imageOf = (href: string) => {
  const images = pageMetadata(href).openGraph?.images;
  const [image] = Array.isArray(images) ? images : [images];
  return typeof image === "object" && image !== null && "url" in image ? String(image.url) : String(image);
};

describe("imagens de compartilhamento", () => {
  it("a da landing é uma das imagens geradas", () => {
    expect(generated.has(ogImagePath(LANDING_OG_SLUG))).toBe(true);
  });

  it("cada página aponta para uma imagem gerada", () => {
    for (const { href } of chapters) expect(generated.has(imageOf(href)), href).toBe(true);
  });
});
