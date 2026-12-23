import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/app/aula" }));

import { Announcer } from "@/components/announcer";
import type { LessonProps } from "@/components/lesson-layout";
import { ArraysLists } from "@/components/lessons/arrays-lists";
import { BigO } from "@/components/lessons/big-o";
import { BigOConstants } from "@/components/lessons/big-o-constants";
import { DivideAndConquer } from "@/components/lessons/divide-and-conquer";
import { Knn } from "@/components/lessons/knn";
import { KnnRegressionPage } from "@/components/lessons/knn-regression-page";
import { MovieRecommendation } from "@/components/lessons/movie-recommendation";
import { OcrKnn } from "@/components/lessons/ocr-knn";
import { QuicksortMergeSort } from "@/components/lessons/quicksort-merge-sort";
import { SpamFilter } from "@/components/lessons/spam-filter";
import { TravelingSalesman } from "@/components/lessons/traveling-salesman";

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const change = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

type Case = {
  lesson: string;
  Lesson: (props: LessonProps) => React.ReactNode;
  act: () => void;
  announced: RegExp;
};

const CASES: Case[] = [
  {
    lesson: "arrays e listas",
    Lesson: ArraysLists,
    act: () => {
      // o jsdom não expõe os campos pelo nome no formulário (form.position)
      const position = screen.getByLabelText("Posição (índice)") as HTMLInputElement;
      Object.assign(position.form!, { position, value: screen.getByLabelText("Valor (para inserir)") });
      click("Ler posição");
    },
    announced: /^Array, 1 passo: Acesso direto.*Lista encadeada, 1 passo: Percorre 1 nó/,
  },
  {
    lesson: "notação Big O",
    Lesson: BigO,
    act: () => change("Tamanho da entrada (n)", "100"),
    announced: /^Para n = 100: .*O\(n\), 100 operações;/,
  },
  {
    lesson: "constantes escondidas",
    Lesson: BigOConstants,
    act: () => change(/busca simples, O\(n\)/, "2"),
    announced: /^Com 1\.000 itens: busca simples, 2,0 s; busca binária, 10,0 s\. Mais rápida: busca simples\.$/,
  },
  {
    lesson: "soma recursiva",
    Lesson: DivideAndConquer,
    act: () => {
      change("Números a somar", "1, 2, 3");
      click("Somar recursivamente");
    },
    announced: /^A soma é 6, com 4 chamadas\.$/,
  },
  {
    lesson: "KNN",
    Lesson: Knn,
    act: () => change(/^Tamanho/, "10"),
    announced: /^Fruta em \(tamanho 10, vermelhidão 50\): laranja, com 3 de 3 votos\.$/,
  },
  {
    lesson: "KNN: regressão",
    Lesson: KnnRegressionPage,
    act: () => change(/^Movimento/, "10"),
    announced: /^Previsão para o dia \(movimento 10, temperatura 50\): \d+ pães\.$/,
  },
  {
    lesson: "recomendação de filmes",
    Lesson: MovieRecommendation,
    act: () => click("Similaridade do cosseno"),
    announced: /^Nota prevista para Horizonte Azul: 5,00\. Vizinhos: Bia\.$/,
  },
  {
    lesson: "OCR",
    Lesson: OcrKnn,
    act: () => click("7"),
    announced: /^Dígito reconhecido: 7, com \d de 5 votos\.$/,
  },
  {
    lesson: "quicksort × mesclagem, tabela",
    Lesson: QuicksortMergeSort,
    act: () => change("Tamanho da lista (n)", "16"),
    announced: /^Comparações com n = 16\. Aleatória: .*Já ordenada: .*Em ordem inversa: /,
  },
  {
    lesson: "quicksort × mesclagem, árvore",
    Lesson: QuicksortMergeSort,
    act: () => {
      change("Números a ordenar (até 16)", "3, 1, 2");
      click("Ordenar");
    },
    announced: /^Lista ordenada: 1, 2, 3\. \d comparações\.$/,
  },
  {
    lesson: "filtro de spam",
    Lesson: SpamFilter,
    act: () => change("Mensagem a classificar", "reunião amanhã"),
    announced: /^Mensagem normal, com .*% de chance de spam\. 2 de 2 palavras conhecidas\.$/,
  },
  {
    lesson: "caixeiro-viajante",
    Lesson: TravelingSalesman,
    act: () => change("Número de cidades", "5"),
    announced: /^Com 5 cidades: a força bruta testa 24 rotas\. O guloso /,
  },
];

const open = (Lesson: Case["Lesson"]) => {
  render(
    <Announcer>
      <Lesson explanation={null} />
    </Announcer>,
  );
  // a do layout, que existe desde antes; as de erro usam role="alert"
  return screen.getByRole("status");
};
const pause = () => act(() => vi.advanceTimersByTime(1000));

describe("anúncio dos resultados que mudam sem trocar de tela", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(CASES)("$lesson", ({ Lesson, act: interact, announced }) => {
    const status = open(Lesson);
    pause();
    expect(status).toBeEmptyDOMElement();
    interact();
    pause();
    expect(status.textContent).toMatch(announced);
  });

  it("arrastar o controle anuncia só o resultado final", () => {
    const status = open(TravelingSalesman);
    for (const n of ["6", "5", "4"]) {
      change("Número de cidades", n);
      act(() => vi.advanceTimersByTime(100));
      expect(status).toBeEmptyDOMElement();
    }
    pause();
    expect(status.textContent).toMatch(/^Com 4 cidades/);
  });

  it("limpar o ponto do KNN anuncia que não há mais resultado", () => {
    const status = open(Knn);
    change(/^Tamanho/, "10");
    pause();
    click("Limpar");
    pause();
    expect(status).toHaveTextContent("Sem fruta nova no gráfico.");
  });
});
