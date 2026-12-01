import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SelectionSort } from "@/components/lessons/selection-sort";

const sortList = async (text: string) => {
  const user = userEvent.setup();
  render(<SelectionSort explanation={null} />);
  await user.type(screen.getByLabelText("Números a ordenar"), text);
  await user.click(screen.getByRole("button", { name: "Ordenar" }));
};

describe("SelectionSort", () => {
  it("recusa texto que não é número", async () => {
    await sortList("x");
    expect(screen.getByText("Digite apenas números, separados por vírgula.")).toBeInTheDocument();
  });

  it("aceita 30 números e recusa 31", async () => {
    await sortList(Array.from({ length: 31 }, (_, i) => 31 - i).join(" "));
    expect(screen.getByText("Use no máximo 30 números.")).toBeInTheDocument();
  });

  it("mostra uma rodada por item numa lista válida", async () => {
    await sortList("5, 3, 6, 2, 10");
    expect(screen.queryByText(/Use no máximo/)).not.toBeInTheDocument();
    expect(screen.getByText("Rodadas").nextSibling).toHaveTextContent("5");
  });
});
