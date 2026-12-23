import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BigOConstants } from "@/components/lessons/big-o-constants";

const linear = () => screen.getByLabelText(/busca simples, O\(n\)/);
// tempo da busca simples para 1.000 itens
const linearTotal = () => screen.getByText("Busca simples", { selector: ".text-sm" }).nextSibling;

describe("BigOConstants", () => {
  it.each(["0.5", "0,5", ",5"])("deixa digitar %s sem mexer no texto", async (text) => {
    render(<BigOConstants explanation={null} />);
    await userEvent.clear(linear());
    expect(linear()).toHaveValue("");
    await userEvent.type(linear(), text);
    expect(linear()).toHaveValue(text);
    expect(linearTotal()).toHaveTextContent("500 ms");
  });

  it("com um valor que não vale, mantém o texto e o último resultado e explica ao sair do campo", async () => {
    render(<BigOConstants explanation={null} />);
    await userEvent.clear(linear());
    await userEvent.type(linear(), "0");
    expect(linear()).not.toHaveAttribute("aria-invalid");
    expect(linearTotal()).toHaveTextContent("1,0 s");

    await userEvent.tab();
    expect(linear()).toHaveValue("0");
    expect(linear()).toHaveAttribute("aria-invalid", "true");
    expect(linear()).toHaveAccessibleDescription("Digite um número a partir de 0,001.");

    await userEvent.type(linear(), ",2");
    expect(linear()).not.toHaveAttribute("aria-invalid");
    expect(linear()).not.toHaveAccessibleDescription();
    expect(linearTotal()).toHaveTextContent("200 ms");
  });
});
