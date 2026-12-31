import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BigOConstants } from "@/components/lessons/big-o-constants";

const binary = () => screen.getByLabelText(/busca binária, O\(log n\)/);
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

  it("diz que a busca binária ganha em qualquer tamanho quando não há cruzamento na página", async () => {
    render(<BigOConstants explanation={null} />);
    expect(screen.getByText(/só passa a compensar a partir de cerca de 13\.747 itens/)).toBeInTheDocument();

    await userEvent.clear(linear());
    await userEvent.type(linear(), "1000");
    await userEvent.clear(binary());
    await userEvent.type(binary(), "1");
    expect(screen.getByText(/a busca binária ganha em qualquer tamanho desta página/)).toBeInTheDocument();
    expect(screen.queryByText(/só passa a compensar/)).not.toBeInTheDocument();
  });

  it("com o menor tempo aceito, os resultados e o eixo não viram zero", async () => {
    render(<BigOConstants explanation={null} />);
    for (const field of [linear(), binary()]) {
      await userEvent.clear(field);
      await userEvent.type(field, "0,001");
    }
    fireEvent.change(screen.getByRole("slider"), { target: { value: "1" } });
    expect(linearTotal()).toHaveTextContent("10 µs");
    expect(screen.queryByText("0,0 ms")).not.toBeInTheDocument();
  });
});
