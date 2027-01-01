import { expect, test, type Page } from "@playwright/test";
import { chapters, visualizations } from "../lib/chapters";
import { expectNoA11yViolations, expectNoHorizontalScroll } from "./axe";
import { title } from "./fixtures";

const PAGES = [
  { path: "/", heading: /Algoritmo no papel é abstrato/ },
  { path: "/app", heading: /Escolha um algoritmo e mexa nele/ },
  { path: "/nao-existe", heading: /não achamos/ },
];

const click = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const result = (page: Page, text: string | RegExp) => expect(page.getByRole("main").getByText(text).first()).toBeVisible();

/** Executa a aula e vai ao último passo, em que aparecem todas as cores do resultado. */
const runToEnd = (name: string) => async (page: Page) => {
  await click(page, name);
  await click(page, "Ir ao fim");
  await expect(page.getByRole("button", { name: "Ir ao fim" })).toHaveAttribute("aria-disabled", "true");
};

/** O mesmo nas aulas sem "Ir ao fim": avança passo a passo. */
const stepToEnd = (name: string) => async (page: Page) => {
  await click(page, name);
  const next = page.getByRole("button", { name: "Próximo →" });
  while ((await next.getAttribute("aria-disabled")) !== "true") await next.click();
};

/** O que fazer em cada aula para o resultado aparecer. Aula nova sem uma ação aqui falha no teste abaixo. */
const RESULTS: Record<string, (page: Page) => Promise<void>> = {
  "/app/busca-binaria": async (page) => {
    await page.getByRole("spinbutton", { name: "Tamanho do array" }).fill("100");
    await page.getByRole("spinbutton", { name: "Número alvo" }).fill("42");
    await click(page, "Buscar");
    await expect(page.getByRole("status")).toHaveText(/Encontrado/);
  },
  "/app/big-o": async (page) => {
    await page.getByRole("slider", { name: "Tamanho da entrada (n)" }).fill("100");
    await result(page, "a tabela abaixo usa n = 100");
  },
  "/app/arrays-listas": async (page) => {
    await click(page, "Inserir na posição");
    await result(page, "6 passos");
  },
  "/app/ordenacao-selecao": async (page) => {
    await page.getByRole("textbox", { name: "Números a ordenar" }).fill("5, 3, 6, 2, 10");
    await click(page, "Ordenar");
    await result(page, "Resultado final");
  },
  "/app/recursao": async (page) => {
    await page.getByRole("spinbutton", { name: "Calcular o fatorial de" }).fill("5");
    await stepToEnd("Calcular")(page);
  },
  "/app/caixas-recursao": runToEnd("Procurar a chave"),
  "/app/dividir-conquistar": async (page) => {
    await runToEnd("Dividir o terreno")(page);
    await click(page, "Somar recursivamente");
  },
  "/app/quicksort": async (page) => {
    await page.getByRole("textbox", { name: "Números a ordenar" }).fill("1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12");
    await click(page, "Ordenar");
    await result(page, "Resultado final");
  },
  "/app/quicksort-mesclagem": async (page) => {
    await page.getByRole("textbox", { name: "Números a ordenar (até 16)" }).fill("16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5");
    await click(page, "Ordenar");
    await expect(page.getByRole("status")).toHaveText(/Lista ordenada/);
  },
  "/app/constantes-big-o": async (page) => {
    await page.getByRole("slider", { name: /Tamanho da lista/ }).fill("10");
    await result(page, "10.000.000.000");
  },
  "/app/tabela-hash": async (page) => {
    await click(page, "Carregar exemplo");
    await page.getByRole("textbox", { name: "Chave a buscar" }).fill("maca");
    await click(page, "Buscar");
    await result(page, /Encontrado após/);
  },
  "/app/usos-tabela-hash": async (page) => {
    await click(page, "Carregar votos de exemplo");
    for (let i = 0; i < 9; i++) await click(page, "/sobre");
    await result(page, "acerto: veio do cache");
    await result(page, "já votou: barrado");
  },
  "/app/busca-em-largura": stepToEnd("Buscar"),
  "/app/ordenacao-topologica": runToEnd("Ordenar tarefas"),
  "/app/dijkstra": stepToEnd("Executar de inicio até fim"),
  "/app/bellman-ford": runToEnd("Comparar Dijkstra e Bellman-Ford"),
  "/app/dijkstra-trocas": runToEnd("Achar as trocas mais baratas"),
  "/app/calendario-aulas": runToEnd("Executar algoritmo guloso"),
  "/app/algoritmo-guloso": async (page) => {
    await click(page, "Executar algoritmo guloso");
    // o segundo passo tem um conjunto sendo escolhido, itens cobertos e itens que ainda faltam
    await click(page, "Próximo →");
    await result(page, /^Escolhe /);
  },
  "/app/caixeiro-viajante": async (page) => {
    await page.getByRole("slider", { name: "Número de cidades" }).fill("6");
    await expect(page.getByRole("status")).toHaveText(/Com 6 cidades/);
  },
  "/app/programacao-dinamica": runToEnd("Preencher a tabela"),
  "/app/roteiro-londres": runToEnd("Preencher a tabela"),
  "/app/subcadeia-comum": runToEnd("Preencher a tabela"),
  "/app/knn": async (page) => {
    await page.getByRole("spinbutton", { name: /Tamanho/ }).fill("40");
    await result(page, "Votação entre os 3 vizinhos");
  },
  "/app/knn-regressao": async (page) => {
    await page.getByRole("spinbutton", { name: /Movimento na rua/ }).fill("40");
    await result(page, /^Previsão para o dia/);
  },
  "/app/recomendacao-filmes": async (page) => {
    await click(page, "Similaridade do cosseno");
    await expect(page.getByRole("status")).toHaveText(/Nota prevista/);
  },
  "/app/ocr-knn": async (page) => {
    await click(page, "7");
    await expect(page.getByRole("status")).toHaveText(/Dígito reconhecido: 7/);
  },
  "/app/filtro-spam": async (page) => {
    await click(page, "Oferta de desconto: reunião de vendas");
    await result(page, "Puxa para");
  },
};

test("toda aula com visualização é conferida com o resultado na tela", () => {
  expect(Object.keys(RESULTS)).toEqual(visualizations.map((c) => c.href));
});

const open = async (page: Page, path: string, heading: string | RegExp) => {
  await page.goto(path);
  await expect(title(page, heading)).toBeVisible();
};

// Sem escolha salva, o tema segue o sistema: o colorScheme do navegador escolhe o tema.
for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`tema ${colorScheme === "dark" ? "escuro" : "claro"}`, () => {
    test.use({ colorScheme });

    test("a página abre nesse tema", async ({ page }) => {
      await page.goto("/app");
      const html = expect(page.locator("html"));
      await (colorScheme === "dark" ? html.toHaveClass(/dark/) : html.not.toHaveClass(/dark/));
    });

    for (const { path, heading } of PAGES) {
      test(`${path} sem violações de acessibilidade`, async ({ page }) => {
        await open(page, path, heading);
        await expectNoA11yViolations(page);
      });
    }

    for (const { href } of chapters) {
      test(`${href} sem violações ao abrir e com o resultado`, async ({ page }) => {
        await open(page, href, /./);
        await expectNoA11yViolations(page);
        if (!RESULTS[href]) return;
        await RESULTS[href](page);
        await expectNoA11yViolations(page);
      });
    }
  });
}

// Reflow (WCAG 1.4.10): a 320 px (zoom de 400%) nenhuma tela rola para o lado. É também a
// largura em que as tabelas e os gráficos passam a rolar por dentro, e a área rolável precisa de foco.
test.describe("320×640", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  for (const { path, heading } of PAGES) {
    test(`${path} sem rolagem horizontal`, async ({ page }) => {
      await open(page, path, heading);
      await expectNoHorizontalScroll(page);
    });
  }

  for (const { href } of chapters) {
    test(`${href} sem rolagem horizontal nem violações`, async ({ page }) => {
      await open(page, href, /./);
      await expectNoHorizontalScroll(page);
      await RESULTS[href]?.(page);
      await expectNoHorizontalScroll(page);
      await expectNoA11yViolations(page);
    });
  }

  // o que a pessoa digita pode ser mais longo que a tela: quebra a linha, sem rolar nem cobrir o vizinho
  const LONG = "pneumoultramicroscopicossilicovulcanoconiose";

  test("tabela hash: uma chave longa não faz a página rolar", async ({ page }) => {
    await open(page, "/app/tabela-hash", "Tabelas hash");
    await page.getByRole("textbox", { name: "Chave", exact: true }).fill(LONG);
    await page.getByRole("textbox", { name: "Valor" }).fill(LONG);
    await click(page, "Inserir");
    await result(page, /Balde vazio: chave guardada/);
    await expectNoHorizontalScroll(page);
    await page.getByRole("textbox", { name: "Chave a buscar" }).fill(LONG);
    await click(page, "Buscar");
    await result(page, /Encontrado após 1 comparação/);
    await expectNoHorizontalScroll(page);
  });

  for (const name of ["alessandra", LONG]) {
    test(`usos da tabela hash: o nome "${name}" não cobre o resultado do voto`, async ({ page }) => {
      await open(page, "/app/usos-tabela-hash", "Usos da tabela hash");
      await page.getByRole("textbox", { name: "Nome do eleitor" }).fill(name);
      await click(page, "Votar");
      await expectNoHorizontalScroll(page);
      const row = page.getByRole("region", { name: "Votos registrados" }).getByRole("listitem");
      // mede o texto, e não a caixa: é o texto que passa para fora dela
      const overlap = await row.evaluate((element) => {
        const [first, second] = [...element.children].map((child) => {
          const range = document.createRange();
          range.selectNodeContents(child);
          return range.getBoundingClientRect();
        });
        return first.right > second.left && first.left < second.right && first.bottom > second.top && first.top < second.bottom;
      });
      expect(overlap).toBe(false);
    });
  }

  test("subcadeia comum: a maior resposta possível cabe no cartão", async ({ page }) => {
    await open(page, "/app/subcadeia-comum", "Subcadeia comum");
    for (const name of ["Primeira palavra (linhas)", "Segunda palavra (colunas)"]) {
      const field = page.getByRole("textbox", { name });
      await field.fill("w".repeat(Number(await field.getAttribute("maxlength"))));
    }
    await click(page, "Preencher a tabela");
    await expectNoHorizontalScroll(page);
  });

  test("dividir para conquistar: números com muitas casas não fazem a página rolar", async ({ page }) => {
    await open(page, "/app/dividir-conquistar", "Dividir para conquistar");
    await page.getByRole("textbox", { name: "Números a somar" }).fill(Array(8).fill("0.123456789012345").join(", "));
    await click(page, "Somar recursivamente");
    await expect(page.getByRole("status")).toHaveText(/9 chamadas/);
    await expectNoHorizontalScroll(page);
  });

  test("arrays e listas: um número longo cabe na própria célula", async ({ page }) => {
    await open(page, "/app/arrays-listas", "Arrays e listas encadeadas");
    await page.getByRole("spinbutton", { name: "Valor (para inserir)" }).fill("-1234567890123");
    await click(page, "Inserir na posição");
    const cells = page.getByRole("main").getByText("-1234567890123", { exact: true });
    await expect(cells).toHaveCount(2);
    for (const cell of await cells.all()) {
      const overflow = await cell.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().width - element.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(0);
    }
    await expectNoHorizontalScroll(page);
  });

  test("calendário de aulas: os horários aparecem em texto antes de executar", async ({ page }) => {
    await open(page, "/app/calendario-aulas", "Calendário de aulas");
    await click(page, "Mais aulas");
    const lessons = page.getByRole("list", { name: "Aulas e horários" }).getByRole("listitem");
    await expect(lessons).toHaveCount(7);
    await expect(lessons.nth(2)).toHaveText("C: 9:00–10:30");
    await expectNoHorizontalScroll(page);
  });
});

test("a página começa pelo Pular para o conteúdo", async ({ page }) => {
  await page.goto("/app/busca-binaria");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Pular para o conteúdo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});
