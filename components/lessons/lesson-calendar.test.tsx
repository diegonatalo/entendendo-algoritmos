import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { LessonCalendar } from "@/components/lessons/lesson-calendar";

const schedule = () =>
  within(screen.getByRole("list", { name: "Aulas e horários" }))
    .getAllByRole("listitem")
    .map((item) => item.textContent);

it("lista o início e o fim de cada aula antes de executar, e troca com o exemplo", async () => {
  render(<LessonCalendar explanation={null} />);
  expect(schedule()).toEqual([
    "Arte: 9:00–10:00",
    "Inglês: 9:30–10:30",
    "Matemática: 10:00–11:00",
    "Computação: 10:30–11:30",
    "Música: 11:00–12:00",
  ]);
  await userEvent.click(screen.getByRole("button", { name: "Mais aulas" }));
  expect(schedule()).toHaveLength(7);
  expect(schedule()).toContain("C: 9:00–10:30");
});
