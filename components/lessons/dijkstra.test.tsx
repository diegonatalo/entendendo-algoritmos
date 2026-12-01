import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Dijkstra } from "@/components/lessons/dijkstra";

describe("Dijkstra", () => {
  it("anuncia o passo novo e marca o passo atual na lista", async () => {
    const user = userEvent.setup();
    render(<Dijkstra explanation={null} />);
    await user.click(screen.getByRole("button", { name: /^Executar de/ }));
    const status = screen.getByRole("status");
    const before = status.textContent;
    await user.click(screen.getByRole("button", { name: "Próximo →" }));
    expect(status.textContent).not.toBe(before);
    const current = screen.getAllByRole("button").find((b) => b.getAttribute("aria-current") === "step");
    expect(current).toHaveTextContent(status.textContent ?? "");
    expect(current).toHaveTextContent(/^2\./);
  });
});
