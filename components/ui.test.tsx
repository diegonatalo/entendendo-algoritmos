import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { ErrorMessage, StepControls, StepDescription } from "@/components/ui";

const STEPS = ["Começa pelo nó A", "Visita o nó B", "Chega ao nó C"];

const Stepper = () => {
  const [currentStep, setCurrentStep] = useState(0);
  return (
    <>
      <StepDescription>{STEPS[currentStep]}</StepDescription>
      <StepControls currentStep={currentStep} total={STEPS.length} onChange={setCurrentStep} />
    </>
  );
};

describe("StepDescription", () => {
  it("é uma região live educada", () => {
    render(<StepDescription>Passo</StepDescription>);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("aria-atomic", "true");
  });

  it("mostra o texto do novo passo depois de avançar, voltar e ir ao fim", async () => {
    const user = userEvent.setup();
    render(<Stepper />);
    expect(screen.getByRole("status")).toHaveTextContent("Começa pelo nó A");
    await user.click(screen.getByRole("button", { name: "Próximo →" }));
    expect(screen.getByRole("status")).toHaveTextContent("Visita o nó B");
    await user.click(screen.getByRole("button", { name: "← Anterior" }));
    expect(screen.getByRole("status")).toHaveTextContent("Começa pelo nó A");
    await user.click(screen.getByRole("button", { name: "Ir ao fim" }));
    expect(screen.getByRole("status")).toHaveTextContent("Chega ao nó C");
  });
});

describe("StepControls no fim e no começo", () => {
  it("o botão que deixa de valer fica aria-disabled, não disabled, e o foco continua nele", async () => {
    const user = userEvent.setup();
    render(<Stepper />);
    const next = screen.getByRole("button", { name: "Próximo →" });
    next.focus();
    await user.keyboard("{Enter}{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Chega ao nó C");
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toBeEnabled();
    expect(next).toHaveFocus();
    // no fim, mais um Enter não faz nada
    await user.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Chega ao nó C");
  });
});

describe("ErrorMessage", () => {
  it("a região de alerta existe antes do erro e recebe a mensagem", () => {
    const { rerender } = render(<ErrorMessage message="" />);
    const alert = screen.getByRole("alert");
    expect(alert).toBeEmptyDOMElement();
    rerender(<ErrorMessage message="Use no máximo 20 números." />);
    expect(alert).toHaveTextContent("Use no máximo 20 números.");
  });
});
