import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LessonProps } from "@/components/lesson-layout";
import { ArraysLists } from "@/components/lessons/arrays-lists";
import { CommonSubstring } from "@/components/lessons/common-substring";
import { DivideAndConquer } from "@/components/lessons/divide-and-conquer";
import { Quicksort } from "@/components/lessons/quicksort";
import { QuicksortMergeSort } from "@/components/lessons/quicksort-merge-sort";
import { SelectionSort } from "@/components/lessons/selection-sort";

type Case = {
  form: string;
  Lesson: (props: LessonProps) => React.ReactNode;
  field: string;
  wrong: string;
  right: string;
  /** Botão que envia, quando o formulário não usa o submit. */
  button?: string;
  message: string;
};

const CASES: Case[] = [
  { form: "ordenação por seleção", Lesson: SelectionSort, field: "Números a ordenar", wrong: "a, b", right: "2, 1", message: "Digite apenas números, separados por vírgula." },
  { form: "quicksort", Lesson: Quicksort, field: "Números a ordenar", wrong: "a, b", right: "2, 1", message: "Digite apenas números, separados por vírgula." },
  { form: "mesclagem", Lesson: QuicksortMergeSort, field: "Números a ordenar (até 16)", wrong: "a, b", right: "2, 1", message: "Digite de 1 a 16 números, separados por vírgula." },
  { form: "soma recursiva", Lesson: DivideAndConquer, field: "Números a somar", wrong: "a, b", right: "2, 1", message: "Digite até 8 números, separados por vírgula." },
  { form: "terreno, largura", Lesson: DivideAndConquer, field: "Largura", wrong: "0", right: "10", message: "Use números inteiros de 1 a 2000." },
  { form: "terreno, altura", Lesson: DivideAndConquer, field: "Altura", wrong: "2001", right: "10", message: "Use números inteiros de 1 a 2000." },
  { form: "subcadeia, primeira palavra", Lesson: CommonSubstring, field: "Primeira palavra (linhas)", wrong: " ", right: "casa", message: "Digite duas palavras de 1 a 10 letras." },
  { form: "subcadeia, segunda palavra", Lesson: CommonSubstring, field: "Segunda palavra (colunas)", wrong: "", right: "casa", message: "Digite duas palavras de 1 a 10 letras." },
  { form: "arrays, posição", Lesson: ArraysLists, field: "Posição (índice)", wrong: "9", right: "1", button: "Inserir na posição", message: "Escolha uma posição de 0 a 5." },
  { form: "arrays, valor", Lesson: ArraysLists, field: "Valor (para inserir)", wrong: "", right: "7", button: "Inserir na posição", message: "Digite o valor a inserir." },
];

const send = (field: HTMLInputElement, text: string, button?: string) => {
  fireEvent.change(field, { target: { value: text } });
  if (!button) return fireEvent.submit(field.form!);
  // o jsdom não expõe os campos pelo nome no formulário (form.position)
  Object.assign(field.form!, {
    position: screen.getByLabelText("Posição (índice)"),
    value: screen.getByLabelText("Valor (para inserir)"),
  });
  return fireEvent.click(screen.getByRole("button", { name: button }));
};

describe("envio recusado", () => {
  it.each(CASES)("$form: liga o erro ao campo e leva o foco a ele", ({ Lesson, field, wrong, right, button, message }) => {
    render(<Lesson explanation={null} />);
    const input = screen.getByLabelText<HTMLInputElement>(field);
    expect(input).not.toHaveAttribute("aria-invalid");

    send(input, wrong, button);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(expect.stringContaining(message));
    expect(input).toHaveFocus();

    send(input, right, button);
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAccessibleDescription(expect.stringContaining(message));
  });

  it("arrays: a lista cheia avisa sem culpar um campo", () => {
    render(<ArraysLists explanation={null} />);
    const position = screen.getByLabelText<HTMLInputElement>("Posição (índice)");
    for (let i = 0; i < 8; i++) send(position, "0", "Inserir na posição");
    expect(screen.getByText("No máximo 12 itens.")).toBeInTheDocument();
    expect(position).not.toHaveAttribute("aria-invalid");
  });
});
