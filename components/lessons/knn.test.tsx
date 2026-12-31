import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Knn } from "@/components/lessons/knn";

const marks = (scope: Element) => [...scope.querySelectorAll("[data-category]")];
const plot = () => screen.getByRole("img", { name: /Gráfico de frutas/ });

describe("Knn", () => {
  it("cada classe tem uma forma própria, no gráfico e na legenda", () => {
    const { container } = render(<Knn explanation={null} />);
    for (const scope of [plot(), container]) {
      const shapes = marks(scope).map((mark) => `${mark.getAttribute("data-category")}: ${mark.tagName}`);
      expect([...new Set(shapes)].sort()).toEqual(["laranja: circle", "toranja: path"]);
    }
    expect(marks(container).length - marks(plot()).length).toBe(2);
  });

  it("com uma fruta nova, as que não são vizinhas perdem só o preenchimento, e não o contorno", () => {
    render(<Knn explanation={null} />);
    fireEvent.change(screen.getByRole("spinbutton", { name: /Tamanho/ }), { target: { value: "40" } });
    const dimmed = marks(plot()).filter((mark) => mark.getAttribute("fill-opacity") !== "1");
    expect(screen.getByText("Votação entre os 3 vizinhos")).toBeInTheDocument();
    expect(dimmed.length).toBeGreaterThan(10);
    for (const mark of dimmed) {
      expect(mark).not.toHaveAttribute("opacity");
      expect(mark.getAttribute("class")).toMatch(/stroke-(step|alert)-line-400/);
    }
  });

  it("com k = 1, fala do vizinho no singular", () => {
    render(<Knn explanation={null} />);
    fireEvent.change(screen.getByRole("spinbutton", { name: /Tamanho/ }), { target: { value: "40" } });
    fireEvent.change(screen.getByRole("slider"), { target: { value: "1" } });
    expect(screen.getByText("Voto do vizinho mais próximo")).toBeInTheDocument();
  });
});
