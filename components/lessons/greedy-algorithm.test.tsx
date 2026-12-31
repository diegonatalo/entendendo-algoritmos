import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { GreedyAlgorithm } from "@/components/lessons/greedy-algorithm";

it("a contagem de itens novos de cada conjunto concorda em número", async () => {
  render(<GreedyAlgorithm explanation={null} />);
  await userEvent.click(screen.getByRole("button", { name: "Executar algoritmo guloso" }));
  const next = screen.getByRole("button", { name: "Próximo →" });
  const counts: string[] = [];
  while (next.getAttribute("aria-disabled") !== "true") {
    counts.push(...screen.getAllByText(/^cobriria/).map((element) => element.textContent!));
    await userEvent.click(next);
  }
  expect(counts).toContain("cobriria 1 novo");
  expect(counts).toContain("cobriria 2 novos");
  expect(counts).not.toContain("cobriria 1 novos");
});
