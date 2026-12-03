import type { Metadata } from "next";
import { describe, expect, it, vi } from "vitest";
import { metadata as chaptersPageMetadata } from "@/app/app/page";
import { metadata as rootMetadata } from "@/app/layout";
import { CHAPTERS_PAGE, chapters } from "@/lib/chapters";
import { pageMetadata } from "@/lib/metadata";
import { CHAPTERS_OG_SLUG, LANDING_OG_SLUG, ogImagePath, ogSlugs } from "@/lib/og";
import { SITE_NAME } from "@/lib/site";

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

  it("a lista de capítulos (/app) aponta para uma imagem gerada, diferente da landing", () => {
    const images = imagesOf(chaptersPageMetadata);
    expect(images).toHaveLength(2);
    for (const image of images) {
      expect(generated.has(image), image).toBe(true);
      expect(image).toBe(ogImagePath(CHAPTERS_OG_SLUG));
      expect(image).not.toBe(ogImagePath(LANDING_OG_SLUG));
    }
  });

  it("cada página aponta para uma imagem gerada", () => {
    for (const { href } of chapters) {
      const images = imagesOf(pageMetadata(href));
      expect(images, href).toHaveLength(2);
      for (const image of images) expect(generated.has(image), `${href}: ${image}`).toBe(true);
    }
  });
});

describe("metadata da lista de capítulos (/app)", () => {
  it("tem título, descrição, canonical e og:url próprios, sem herdar os da landing", () => {
    expect(chaptersPageMetadata.title).toBe(CHAPTERS_PAGE.title);
    expect(chaptersPageMetadata.description).toBe(CHAPTERS_PAGE.description);
    expect(chaptersPageMetadata.alternates?.canonical).toBe("/app");
    expect(chaptersPageMetadata.openGraph?.url).toBe("/app");
    expect(chaptersPageMetadata.openGraph?.title).toBe(`${CHAPTERS_PAGE.title} · ${SITE_NAME}`);
    expect(chaptersPageMetadata.openGraph?.description).toBe(CHAPTERS_PAGE.description);
    expect(chaptersPageMetadata.twitter?.title).toBe(`${CHAPTERS_PAGE.title} · ${SITE_NAME}`);
    expect(chaptersPageMetadata.description).not.toBe(rootMetadata.description);
  });
});
