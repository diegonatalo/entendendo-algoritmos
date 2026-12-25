import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/app/aula" }));

import { Announcer } from "@/components/announcer";
import type { LessonProps } from "@/components/lesson-layout";
import { DivideAndConquer } from "@/components/lessons/divide-and-conquer";
import { HashTablePage } from "@/components/lessons/hash-table-page";
import { Knn } from "@/components/lessons/knn";
import { LondonItinerary } from "@/components/lessons/london-itinerary";
import { SelectionSort } from "@/components/lessons/selection-sort";

const open = (Lesson: (props: LessonProps) => React.ReactNode) =>
  render(
    <Announcer>
      <Lesson explanation={null} />
    </Announcer>,
  );
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const type = (label: string | RegExp, value: string) => {
  const field = screen.getByLabelText<HTMLInputElement>(label);
  fireEvent.change(field, { target: { value } });
  return field;
};

describe("números em português", () => {
  it("a soma com decimais usa vírgula e não mostra o erro do ponto flutuante", () => {
    open(DivideAndConquer);
    const field = type("Números a somar", "0.1, 0.2");
    expect(field).toHaveAccessibleDescription("A vírgula separa os números. Nos decimais, use ponto: 1.5");
    click("Somar recursivamente");
    expect(screen.getByRole("status")).toHaveTextContent("A soma é 0,3, com 3 chamadas.");
    expect(screen.getByText(/^soma\(\[0,1; 0,2\]\) =/)).toHaveTextContent("soma([0,1; 0,2]) = 0,1 + soma([0,2]) = 0,3");
  });

  it("a ordenação mostra os decimais com vírgula", () => {
    open(SelectionSort);
    fireEvent.submit(type("Números a ordenar", "2, 1.5").form!);
    expect(screen.getByRole("status")).toHaveTextContent("Lista ordenada: 1,5; 2.");
    expect(screen.queryByText("1.5")).not.toBeInTheDocument();
  });

  it("o fator de carga da tabela hash usa vírgula", () => {
    open(HashTablePage);
    click("Carregar exemplo");
    expect(screen.getByText("Fator de carga").nextSibling).toHaveTextContent("1,00");
  });

  it("as distâncias do KNN usam vírgula", () => {
    open(Knn);
    type(/^Tamanho/, "41");
    const distances = screen.getAllByText(/^distância/).map((d) => d.textContent);
    expect(distances).toHaveLength(3);
    for (const distance of distances) expect(distance).toMatch(/^distância \d+,\d$/);
  });

  it("no roteiro, 1 é meio-dia, no singular", () => {
    open(LondonItinerary);
    click("Preencher a tabela");
    expect(screen.getByRole("status")).toHaveTextContent("Abadia de Westminster em 1 meio-dia: máx(");
    click("Próximo →");
    expect(screen.getByRole("status")).toHaveTextContent("em 2 meios-dias: máx(0 sem o item, 7 + 0 com a sobra de 1 meio-dia)");
  });
});
