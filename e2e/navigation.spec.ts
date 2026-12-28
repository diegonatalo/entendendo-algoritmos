import { expect, test } from "@playwright/test";
import { chapters } from "../lib/chapters";
import { collectErrors, title } from "./fixtures";

const PAGES = [
  { path: "/", heading: /Algoritmo no papel é abstrato/ },
  { path: "/app", heading: /Escolha um algoritmo e mexa nele/ },
];

for (const { path, heading } of PAGES) {
  test(`abre ${path} sem erros no console`, async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(title(page, heading)).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("a landing e a lista de capítulos dizem de quem é o livro e que o projeto é independente", async ({ page }) => {
  for (const { path } of PAGES) {
    await page.goto(path);
    await expect(page.getByText(/Projeto independente, inspirado no livro.*Aditya Bhargava/)).toBeVisible();
  }
});

// cada aula é uma página estática diferente, com a própria visualização: todas abrem sem erro
test.describe("aulas", () => {
  for (const chapter of chapters) {
    test(`abre ${chapter.href} sem erros no console`, async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(chapter.href);
      expect(response?.status()).toBe(200);
      await expect(title(page, /./)).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});

test("a lista de capítulos leva à aula escolhida", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("main").getByRole("link", { name: /Busca binária/ }).first().click();
  await expect(page).toHaveURL(/\/app\/busca-binaria$/);
  await expect(title(page, "Busca binária")).toBeVisible();
});

test("o endereço antigo de uma aula redireciona para /app", async ({ page }) => {
  await page.goto("/busca-binaria");
  await expect(page).toHaveURL(/\/app\/busca-binaria$/);
  await expect(title(page, "Busca binária")).toBeVisible();
});

test("o tema escolhido continua depois de recarregar", async ({ page }) => {
  await page.goto("/app");
  const html = page.locator("html");
  const toDark = page.getByRole("button", { name: "Mudar para o tema escuro" }).filter({ visible: true });
  if (await toDark.isVisible()) await toDark.click();
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Mudar para o tema claro" }).filter({ visible: true }).click();
  await page.reload();
  await expect(html).not.toHaveClass(/dark/);
});

test("a 404 avisa, sugere a aula parecida e leva de volta aos capítulos", async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto("/app/busca-binari");
  expect(response?.status()).toBe(404);
  await expect(title(page, /não achamos/)).toBeVisible();
  await expect(page.getByRole("region", { name: "Você quis dizer" }).getByRole("link", { name: /Busca binária/ })).toBeVisible();
  // o Chromium registra a própria resposta 404 como erro; qualquer outro (hidratação) é defeito
  expect(errors.filter((error) => !error.includes("status of 404"))).toEqual([]);
  await page.getByRole("link", { name: /Ver os capítulos/ }).click();
  await expect(page).toHaveURL(/\/app$/);
});

test("a 404 sem JavaScript não mostra um endereço que a pessoa não digitou", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/app/busca-binari");
  await expect(page.getByRole("main")).toContainText("O endereço digitado não existe.");
  await expect(page.getByRole("main")).not.toContainText("_not-found");
  await context.close();
});

test("girar o tablet com o menu aberto fecha a gaveta e a página volta a rolar", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/app/busca-binaria");
  await page.getByRole("button", { name: "Abrir menu de capítulos" }).click();
  await expect(page.getByRole("dialog", { name: "Menu de capítulos" })).toBeVisible();

  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(page.getByRole("dialog", { includeHidden: true })).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  // o botão que abriu o menu sumiu: o foco vai para a página atual na barra lateral
  await expect(page.getByRole("link", { name: "Busca binária" }).and(page.locator("[aria-current=page]"))).toBeFocused();
});

test.describe("imagens de compartilhamento", () => {
  for (const slug of ["start", "chapters", "busca-binaria"]) {
    test(`/og/${slug} é um PNG`, async ({ request }) => {
      const response = await request.get(`/og/${slug}`);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("image/png");
      expect((await response.body()).subarray(1, 4).toString()).toBe("PNG");
    });
  }

  test("/og de uma página que não existe responde 404", async ({ request }) => {
    const response = await request.get("/og/nao-existe");
    expect(response.status()).toBe(404);
  });
});
