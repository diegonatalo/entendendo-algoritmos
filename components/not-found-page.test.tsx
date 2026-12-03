import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/app/busca-binari" }));

import { NotFoundPage } from "./not-found-page";

describe("NotFoundPage", () => {
  it("nomeia a seção de sugestões pelo título e sugere a página parecida", () => {
    render(<NotFoundPage />);
    const region = screen.getByRole("region", { name: "Você quis dizer" });
    expect(region).toHaveTextContent("/app/busca-binaria");
  });

  it("não repete o id do título quando a tela aparece duas vezes (cacheComponents)", () => {
    render(
      <>
        <NotFoundPage />
        <NotFoundPage />
      </>,
    );
    const regions = screen.getAllByRole("region", { name: "Você quis dizer" });
    expect(regions).toHaveLength(2);
    const ids = regions.map((region) => region.getAttribute("aria-labelledby"));
    expect(new Set(ids).size).toBe(2);
  });
});
