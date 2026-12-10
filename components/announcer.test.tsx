import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/app/busca-binaria" }));

import { Announcer, useAnnounce } from "@/components/announcer";
import { StepControls, StepDescription } from "@/components/ui";

const Search = () => {
  const announce = useAnnounce();
  return (
    <button type="button" onClick={() => announce("Encontrado em 4 tentativas.")}>
      Buscar
    </button>
  );
};

const Steps = () => {
  const [executed, setExecuted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const steps = ["Começa pelo início", "Visita b"];
  return (
    <>
      <button type="button" onClick={() => setExecuted(true)}>
        Executar
      </button>
      {executed && (
        <>
          <StepDescription>{steps[currentStep]}</StepDescription>
          <StepControls currentStep={currentStep} total={steps.length} onChange={setCurrentStep} />
        </>
      )}
    </>
  );
};

describe("Announcer", () => {
  it("a região de anúncios já existe antes do resultado e recebe o resumo", async () => {
    render(
      <Announcer>
        <Search />
      </Announcer>,
    );
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));
    expect(status).toHaveTextContent("Encontrado em 4 tentativas.");
  });

  it("a mesma frase de novo muda o texto, para ser lida outra vez", async () => {
    render(
      <Announcer>
        <Search />
      </Announcer>,
    );
    const status = screen.getByRole("status");
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));
    const first = status.textContent;
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));
    expect(status.textContent).not.toBe(first);
  });

  it("o passo é anunciado na região que já existia, quando aparece e quando muda", async () => {
    render(
      <Announcer>
        <Steps />
      </Announcer>,
    );
    const status = screen.getByRole("status");
    await userEvent.click(screen.getByRole("button", { name: "Executar" }));
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(status).toHaveTextContent("Começa pelo início");
    await userEvent.click(screen.getByRole("button", { name: "Próximo →" }));
    expect(status).toHaveTextContent("Visita b");
  });
});
