import { expect, test } from "@playwright/test";
import { expectNoA11yViolations, expectNoHorizontalScroll } from "./axe";
import { title } from "./fixtures";

// a landing, a lista, uma aula de cada tipo de visualização (array, pilha, grafo, gráfico) e a 404
const PAGES = [
  { path: "/", heading: /Algoritmo no papel é abstrato/ },
  { path: "/app", heading: /Escolha um algoritmo e mexa nele/ },
  { path: "/app/busca-binaria", heading: "Busca binária" },
  { path: "/app/recursao", heading: "Recursão" },
  { path: "/app/dijkstra", heading: "Algoritmo de Dijkstra" },
  { path: "/app/knn", heading: "K-vizinhos mais próximos" },
  { path: "/nao-existe", heading: /não achamos/ },
];

// Sem escolha salva, o tema segue o sistema: o colorScheme do navegador escolhe o tema.
for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`tema ${colorScheme === "dark" ? "escuro" : "claro"}`, () => {
    test.use({ colorScheme });

    for (const { path, heading } of PAGES) {
      test(`${path} sem violações de acessibilidade`, async ({ page }) => {
        await page.goto(path);
        await expect(title(page, heading)).toBeVisible();
        const html = expect(page.locator("html"));
        await (colorScheme === "dark" ? html.toHaveClass(/dark/) : html.not.toHaveClass(/dark/));
        await expectNoA11yViolations(page);
      });
    }

    test("busca binária com o resultado na tela sem violações", async ({ page }) => {
      await page.goto("/app/busca-binaria");
      await page.getByRole("spinbutton", { name: "Tamanho do array" }).fill("100");
      await page.getByRole("spinbutton", { name: "Número alvo" }).fill("42");
      await page.getByRole("button", { name: "Buscar" }).click();
      await expect(page.getByRole("status")).toHaveText(/Encontrado/);
      await expectNoA11yViolations(page);
    });
  });
}

// Reflow (WCAG 1.4.10): a 320 px (zoom de 400%) nenhuma tela rola para o lado.
test.describe("320×640 sem rolagem horizontal", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  for (const { path, heading } of PAGES) {
    test(path, async ({ page }) => {
      await page.goto(path);
      await expect(title(page, heading)).toBeVisible();
      await expectNoHorizontalScroll(page);
    });
  }
});

test("a página começa pelo Pular para o conteúdo", async ({ page }) => {
  await page.goto("/app/busca-binaria");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Pular para o conteúdo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});
