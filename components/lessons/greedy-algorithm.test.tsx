import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { GreedyAlgorithm } from "@/components/lessons/greedy-algorithm";

it("diz em texto, e com uma marca, quais itens já estão cobertos", async () => {
  render(<GreedyAlgorithm explanation={null} />);
  await userEvent.click(screen.getByRole("button", { name: "Executar algoritmo guloso" }));
  const items = screen.getByRole("group", { name: "Situação dos itens" });
  expect(items).toHaveTextContent(/^mt \(falta\)wa \(falta\)/);
  expect(items).not.toHaveTextContent("✓");

  const next = screen.getByRole("button", { name: "Próximo →" });
  await userEvent.click(next);
  expect(items).toHaveTextContent("✓ id (coberto)");
  expect(items).toHaveTextContent("mt (falta)");

  while (next.getAttribute("aria-disabled") !== "true") await userEvent.click(next);
  expect(items).not.toHaveTextContent("falta");
});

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
