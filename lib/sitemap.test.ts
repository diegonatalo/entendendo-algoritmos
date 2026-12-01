import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { CONTENT_UPDATED_AT } from "@/lib/site";

describe("sitemap", () => {
  it("usa a data do conteúdo, não a do build", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(2);
    for (const entry of entries) {
      expect(entry.lastModified).toEqual(new Date(CONTENT_UPDATED_AT));
    }
  });

  it("tem uma data válida e que não está no futuro", () => {
    const date = new Date(CONTENT_UPDATED_AT);
    expect(Number.isNaN(date.getTime())).toBe(false);
    expect(date.getTime()).toBeLessThanOrEqual(Date.now());
  });
});
