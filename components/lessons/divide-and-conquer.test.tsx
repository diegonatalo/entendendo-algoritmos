import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DivideAndConquer } from "@/components/lessons/divide-and-conquer";

describe("DivideAndConquer", () => {
  it("recusa medida fora de 1 a 2000", async () => {
    const user = userEvent.setup();
    render(<DivideAndConquer explanation={null} />);
    const width = screen.getByLabelText("Largura");
    await user.clear(width);
    await user.type(width, "0");
    fireEvent.submit(width.closest("form")!);
    expect(screen.getByText("Use números inteiros de 1 a 2000.")).toBeInTheDocument();
    expect(screen.queryByText("MDC")).not.toBeInTheDocument();
  });

  it("acha o MDC e os botões de passo respeitam o começo e o fim", async () => {
    const user = userEvent.setup();
    render(<DivideAndConquer explanation={null} />);
    await user.click(screen.getByRole("button", { name: "Dividir o terreno" }));
    expect(screen.getByText("MDC").nextSibling).toHaveTextContent("80");

    const previous = screen.getByRole("button", { name: "← Anterior" });
    const next = screen.getByRole("button", { name: "Próximo →" });
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(next).not.toHaveAttribute("aria-disabled");

    await user.click(screen.getByRole("button", { name: "Ir ao fim" }));
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(previous).not.toHaveAttribute("aria-disabled");
    const passo = screen.getByText("Passo").nextSibling?.textContent ?? "";
    const [current, total] = passo.split(" / ");
    expect(current).toBe(total);
  });

  it("avisa quando os quadrados do passo não aparecem no desenho", async () => {
    const user = userEvent.setup();
    render(<DivideAndConquer explanation={null} />);
    const split = screen.getByRole("button", { name: "Dividir o terreno" });
    await user.click(split);
    expect(screen.queryByText(/pequenos demais/)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Largura"), { target: { value: "2000" } });
    fireEvent.change(screen.getByLabelText("Altura"), { target: { value: "1" } });
    await user.click(split);
    expect(screen.getByText(/os quadrados de 1×1 são pequenos demais para aparecer no desenho/)).toBeInTheDocument();
  });

  it("recusa mais de 8 números na soma recursiva", async () => {
    const user = userEvent.setup();
    render(<DivideAndConquer explanation={null} />);
    const input = screen.getByDisplayValue("2, 4, 6");
    await user.clear(input);
    await user.type(input, "1 2 3 4 5 6 7 8 9");
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByText("Digite até 8 números, separados por vírgula.")).toBeInTheDocument();
  });
});
