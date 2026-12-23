import { expect, test } from "@playwright/test";
import { collectErrors, title } from "./fixtures";

// Tudo pelo teclado: Tab entre os campos, Enter para enviar e para avançar os passos.

test("busca binária: encontra o alvo e mostra cada tentativa", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/app/busca-binaria");
  await expect(title(page, "Busca binária")).toBeVisible();

  await page.getByRole("spinbutton", { name: "Tamanho do array" }).focus();
  await page.keyboard.type("100");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("spinbutton", { name: "Número alvo" })).toBeFocused();
  await page.keyboard.type("42");
  await page.keyboard.press("Enter");

  // 1 a 100, alvo 42: os meios são 50, 25, 37, 43, 40, 41 e 42
  await expect(page.getByRole("status")).toHaveText("Encontrado em 7 tentativas, de no máximo 7.");
  const main = page.getByRole("main");
  await expect(main.getByText("Encontrado", { exact: true })).toBeVisible();
  const attempts = main.getByRole("list").filter({ hasText: "Meio =" }).getByRole("listitem");
  await expect(attempts).toHaveCount(7);
  await expect(attempts.first()).toContainText("Meio = 50 — maior que o alvo, descarta a direita");
  await expect(attempts.last()).toContainText("Meio = 42 — é o alvo!");

  // um alvo fora do array: a busca termina sem achar
  await page.getByRole("spinbutton", { name: "Número alvo" }).fill("500");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Não encontrado, depois de 7 tentativas.");
  await expect(main.getByText("Não encontrado", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("recursão: avança e volta os passos da pilha", async ({ page }) => {
  await page.goto("/app/recursao");
  await page.getByRole("spinbutton", { name: "Calcular o fatorial de" }).focus();
  await page.keyboard.type("5");
  await page.keyboard.press("Enter");

  const main = page.getByRole("main");
  await expect(main.getByText("120", { exact: true })).toBeVisible();
  await expect(main.getByText("1 / 10", { exact: true })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("fatorial(5) chama fatorial(4)");

  const next = page.getByRole("button", { name: "Próximo →" });
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(main.getByText("2 / 10", { exact: true })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("fatorial(4) chama fatorial(3)");

  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "← Anterior" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(main.getByText("1 / 10", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "← Anterior" })).toHaveAttribute("aria-disabled", "true");
});

test("constantes escondidas: aceita vírgula e ponto e anuncia o resultado", async ({ page }) => {
  await page.goto("/app/constantes-big-o");
  const field = page.getByRole("textbox", { name: "Tempo por passo da busca simples, O(n) (ms)" });
  for (const text of ["0,5", "0.25"]) {
    await field.selectText();
    await page.keyboard.type(text, { delay: 50 });
    await expect(field).toHaveValue(text);
    const total = text === "0,5" ? "500 ms" : "250 ms";
    await expect(page.getByRole("status")).toHaveText(
      `Com 1.000 itens: busca simples, ${total}; busca binária, 10,0 s. Mais rápida: busca simples.`,
    );
  }
});
