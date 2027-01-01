import { describe, expect, it } from "vitest";
import { chapters, visualizations } from "@/lib/chapters";
import { CHAPTERS_OG_SLUG, LANDING_OG_SLUG, ogCard, ogSlugs, ogTitleSize } from "@/lib/og";

describe("ogSlugs", () => {
  it("tem a landing, a lista de capítulos e uma imagem por página", () => {
    const slugs = ogSlugs();
    expect(slugs.slice(0, 2)).toEqual([LANDING_OG_SLUG, CHAPTERS_OG_SLUG]);
    expect(slugs).toHaveLength(chapters.length + 2);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("ogCard", () => {
  it("a landing traz o título com o trecho marcado", () => {
    const card = ogCard("start");
    expect(card?.marked).toBe("Em movimento");
    expect(card?.description).toBe(`${visualizations.length} visualizações interativas, passo a passo.`);
  });

  it("a lista de capítulos traz o título dela, com o trecho marcado", () => {
    const card = ogCard(CHAPTERS_OG_SLUG);
    expect(card?.marked).toBe("mexa nele");
    expect(card?.label).toMatch(new RegExp(`^${visualizations.length} VISUALIZAÇÕES · `));
  });

  it("cada página traz capítulo, nome do assunto e código", () => {
    const card = ogCard("quicksort");
    expect(card?.title).toBe("Quicksort");
    expect(card?.label).toBe("CAPÍTULO 4 · DIVIDIR PARA CONQUISTAR · 4.2");
  });

  it("todas as páginas têm cartão", () => {
    for (const slug of ogSlugs()) expect(ogCard(slug), slug).not.toBeNull();
  });

  it("slug desconhecido não tem cartão", () => {
    expect(ogCard("nao-existe")).toBeNull();
  });
});

describe("ogTitleSize", () => {
  it("diminui com o tamanho do título", () => {
    expect(ogTitleSize("Quicksort")).toBeGreaterThan(ogTitleSize("Dijkstra: livro por piano"));
    expect(ogTitleSize("Dijkstra: livro por piano")).toBeGreaterThan(ogTitleSize("Algoritmo no papel é abstrato. Em movimento, faz sentido."));
  });
});
