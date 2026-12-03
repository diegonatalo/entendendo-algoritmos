import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Marquee } from "./marquee";

const reduceMotion = (reduce: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches: reduce, addEventListener: () => {}, removeEventListener: () => {} }));

const track = () => screen.getByTestId("marquee-track");

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Marquee", () => {
  it("rola sozinha e para no hover, no foco do teclado e enquanto o dedo segura a faixa", () => {
    reduceMotion(false);
    render(<Marquee titles={["Busca binária", "Quicksort"]} />);
    expect(track()).toHaveClass("animate-marquee");
    expect(track()).toHaveAttribute("data-moving", "true");
    expect(track()).toHaveClass(
      "group-hover:[animation-play-state:paused]",
      "group-focus-within:[animation-play-state:paused]",
      "group-active:[animation-play-state:paused]",
    );
  });

  it("para e volta no botão, pelo teclado", async () => {
    reduceMotion(false);
    const user = userEvent.setup();
    render(<Marquee titles={["Busca binária"]} />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Pausar a faixa de capítulos" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(track()).toHaveAttribute("data-moving", "false");
    expect(track()).toHaveClass("[animation-play-state:paused]");
    await user.click(screen.getByRole("button", { name: "Continuar a faixa de capítulos" }));
    expect(track()).toHaveAttribute("data-moving", "true");
  });

  it("com movimento reduzido fica parada e sem botão", () => {
    reduceMotion(true);
    render(<Marquee titles={["Busca binária"]} />);
    expect(track()).not.toHaveClass("animate-marquee");
    expect(track()).toHaveAttribute("data-moving", "false");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("fica fora da árvore de acessibilidade, que já lista os capítulos em outro lugar", () => {
    reduceMotion(false);
    render(<Marquee titles={["Busca binária"]} />);
    expect(screen.getAllByText("Busca binária")[0].closest("[aria-hidden]")).not.toBeNull();
  });
});
