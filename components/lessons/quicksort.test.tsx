import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Quicksort } from "@/components/lessons/quicksort";

const sortList = async (text: string) => {
  const user = userEvent.setup();
  render(<Quicksort explanation={null} />);
  await user.type(screen.getByLabelText("Números a ordenar"), text);
  await user.click(screen.getByRole("button", { name: "Ordenar" }));
};

describe("Quicksort", () => {
  it("recusa texto que não é número", async () => {
    await sortList("3, a, 2");
    expect(screen.getByText("Digite apenas números, separados por vírgula.")).toBeInTheDocument();
    expect(screen.queryByText("Comparações")).not.toBeInTheDocument();
  });

  it("recusa mais de 20 números", async () => {
    await sortList(Array.from({ length: 21 }, (_, i) => i + 1).join(", "));
    expect(screen.getByText("Use no máximo 20 números.")).toBeInTheDocument();
  });

  it("ordena uma lista válida e mostra as comparações", async () => {
    await sortList("3, 1, 2");
    expect(screen.queryByText(/Digite apenas números/)).not.toBeInTheDocument();
    expect(screen.getByText("Comparações")).toBeInTheDocument();
    expect(screen.getByText("Itens").nextSibling).toHaveTextContent("3");
  });

  it("diz em texto qual é o pivô e de que lado cada lista ficou", async () => {
    await sortList("3, 2, 1");
    const tree = screen.getByRole("region", { name: "Árvore do quicksort" });
    expect(tree).toHaveTextContent(/^32 \(pivô\)1Menores ou iguais: 1Maiores: 3$/);
  });
});
