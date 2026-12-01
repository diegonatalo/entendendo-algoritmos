import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Explanation } from "@/components/explanation";

const simple = [{ type: "p" as const, text: "Texto simples" }];
const technique = [{ type: "p" as const, text: "Texto técnico" }];

describe("Explanation", () => {
  it("põe os dois níveis no HTML, escondidos, mesmo recolhida", () => {
    render(<Explanation simple={simple} technique={technique} />);
    expect(screen.getByText("Texto simples")).not.toBeVisible();
    expect(screen.getByText("Texto técnico")).not.toBeVisible();
  });

  it("abre o nível escolhido e recolhe ao tocar de novo", async () => {
    const user = userEvent.setup();
    render(<Explanation simple={simple} technique={technique} />);
    const button = screen.getByRole("button", { name: /Simples/ });
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Explicação simples" })).toBeVisible();
    expect(screen.getByText("Texto técnico")).not.toBeVisible();
    expect(document.getElementById(button.getAttribute("aria-controls")!)).toHaveTextContent("Texto simples");

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Texto simples")).not.toBeVisible();
  });
});
