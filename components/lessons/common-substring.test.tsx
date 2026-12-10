import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CommonSubstring } from "@/components/lessons/common-substring";

describe("CommonSubstring", () => {
  it("recusa uma palavra vazia", async () => {
    const user = userEvent.setup();
    render(<CommonSubstring explanation={null} />);
    const first = screen.getByLabelText("Primeira palavra (linhas)");
    await user.clear(first);
    fireEvent.submit(first.closest("form")!);
    expect(screen.getByText("Digite duas palavras de 1 a 10 letras.")).toBeInTheDocument();
  });

  it("anda pelos passos dentro dos limites e volta ao início ao preencher de novo", async () => {
    const user = userEvent.setup();
    render(<CommonSubstring explanation={null} />);
    const fill = screen.getByRole("button", { name: "Preencher a tabela" });
    await user.click(fill);

    const previous = screen.getByRole("button", { name: "← Anterior" });
    const next = screen.getByRole("button", { name: "Próximo →" });
    expect(previous).toHaveAttribute("aria-disabled", "true");

    await user.click(next);
    expect(previous).not.toHaveAttribute("aria-disabled");

    await user.click(screen.getByRole("button", { name: "Ir ao fim" }));
    expect(next).toHaveAttribute("aria-disabled", "true");

    await user.clear(screen.getByLabelText("Segunda palavra (colunas)"));
    await user.type(screen.getByLabelText("Segunda palavra (colunas)"), "vista");
    await user.click(fill);
    expect(screen.getByRole("button", { name: "← Anterior" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Próximo →" })).not.toHaveAttribute("aria-disabled");
  });
});
