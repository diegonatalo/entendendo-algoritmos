import { afterEach, describe, expect, it, vi } from "vitest";
import { ogFonts } from "@/lib/og-font";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ogFonts", () => {
  // Com rede, a rota /og/[slug] deixava de ser gerada no build e rodava a cada pedido.
  it("lê os dois pesos do repositório, sem rede", () => {
    const fetch = vi.fn(() => Promise.reject(new Error("sem rede")));
    vi.stubGlobal("fetch", fetch);
    const fonts = ogFonts();
    expect(fonts.map((f) => f.weight)).toEqual([400, 800]);
    for (const font of fonts) {
      expect(font.name).toBe("Bricolage Grotesque");
      // TrueType começa com 0x00010000
      expect(new DataView(font.data).getUint32(0)).toBe(0x00010000);
    }
    expect(fetch).not.toHaveBeenCalled();
  });
});
