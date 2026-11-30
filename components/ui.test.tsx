import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { StepControls, StepDescription } from "@/components/ui";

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
