import type { Metadata } from "next";
import { describe, expect, it, vi } from "vitest";
import { metadata as rootMetadata } from "@/app/layout";
import { chapters } from "@/lib/chapters";
import { pageMetadata } from "@/lib/metadata";
import { ogImagePath, ogSlugs } from "@/lib/og";

// o layout carrega as fontes do Google, que só existem no build do Next
vi.mock("next/font/google", () => {
  const font = () => ({ variable: "", className: "", style: {} });
  return { Inter: font, Bricolage_Grotesque: font, JetBrains_Mono: font };
});

// a rota app/og/[slug] só gera as imagens de ogSlugs(); qualquer outro caminho dá 404
const generated = new Set(ogSlugs().map(ogImagePath));

const urlsOf = (images: unknown): string[] =>
  (Array.isArray(images) ? images : [images]).map((image) =>
    typeof image === "object" && image !== null && "url" in image ? String(image.url) : String(image),
  );

// todas as imagens de compartilhamento declaradas: Open Graph e Twitter
const imagesOf = (metadata: Metadata) => [
  ...urlsOf(metadata.openGraph?.images),
  ...urlsOf(metadata.twitter?.images),
];

describe("imagens de compartilhamento", () => {
  it("o layout raiz (landing) aponta para uma imagem gerada", () => {
    const images = imagesOf(rootMetadata);
    expect(images).toHaveLength(2);
    for (const image of images) expect(generated.has(image), image).toBe(true);
  });

  it("cada página aponta para uma imagem gerada", () => {
    for (const { href } of chapters) {
      const images = imagesOf(pageMetadata(href));
      expect(images, href).toHaveLength(2);
      for (const image of images) expect(generated.has(image), `${href}: ${image}`).toBe(true);
    }
  });
});
