import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CommonSubstring } from "@/components/lessons/common-substring";
import { DynamicProgramming } from "@/components/lessons/dynamic-programming";
import { GreedyAlgorithm } from "@/components/lessons/greedy-algorithm";
import { LessonCalendar } from "@/components/lessons/lesson-calendar";
import { MovieRecommendation } from "@/components/lessons/movie-recommendation";

const CASES = [
  { lesson: "subcadeia comum", Lesson: CommonSubstring, first: "Subcadeia (consecutiva)", second: "Subsequência (com buracos)" },
  { lesson: "programação dinâmica", Lesson: DynamicProgramming, first: "Mochila do livro", second: "Guloso erra aqui" },
  { lesson: "algoritmo guloso", Lesson: GreedyAlgorithm, first: "Estações de rádio (livro)", second: "Quando o guloso erra" },
  { lesson: "calendário de aulas", Lesson: LessonCalendar, first: "Aulas do livro", second: "Mais aulas" },
  { lesson: "recomendação de filmes", Lesson: MovieRecommendation, first: "Distância comum", second: "Notas normalizadas" },
];

describe("botões de escolha", () => {
  it.each(CASES)("$lesson: a escolha atual não é dita só pela cor", async ({ Lesson, first, second }) => {
    render(<Lesson explanation={null} />);
    const a = screen.getByRole("button", { name: first });
    const b = screen.getByRole("button", { name: second });
    expect(a).toHaveAttribute("aria-pressed", "true");
    expect(b).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(b);
    expect(a).toHaveAttribute("aria-pressed", "false");
    expect(b).toHaveAttribute("aria-pressed", "true");
  });
});
