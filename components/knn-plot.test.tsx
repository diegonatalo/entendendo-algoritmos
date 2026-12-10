import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { KnnControls, KnnPlot, plotX, plotY } from "@/components/knn-plot";

describe("KnnControls", () => {
  it("muda o k, sorteia e limpa", async () => {
    const user = userEvent.setup();
    const onKChange = vi.fn();
    const onRandom = vi.fn();
    const onClear = vi.fn();
    render(
      <KnnControls
        k={3}
        onKChange={onKChange}
        randomLabel="Sortear ponto"
        onRandom={onRandom}
        onClear={onClear}
      />,
    );
    fireEvent.change(screen.getByLabelText("Número de vizinhos (k)"), {
      target: { value: "5" },
    });
    expect(onKChange).toHaveBeenCalledWith(5);
    await user.click(screen.getByRole("button", { name: "Sortear ponto" }));
    expect(onRandom).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(onClear).toHaveBeenCalled();
  });

  it("desativa Limpar sem ponto novo", () => {
    render(
      <KnnControls k={1} onKChange={() => {}} randomLabel="Sortear" onRandom={() => {}} />,
    );
    expect(screen.getByRole("button", { name: "Limpar" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("KnnControls pelo teclado", () => {
  it("escolhe o ponto novo pelos campos, de 0 a 100", () => {
    const onPick = vi.fn();
    const { rerender } = render(
      <KnnControls
        k={3}
        onKChange={() => {}}
        randomLabel="Sortear"
        onRandom={() => {}}
        picker={{ point: null, onPick, xLabel: "Tamanho", yLabel: "Vermelhidão" }}
      />,
    );
    fireEvent.change(screen.getByLabelText(/Tamanho/), { target: { value: "30" } });
    expect(onPick).toHaveBeenLastCalledWith({ x: 30, y: 50 });

    rerender(
      <KnnControls
        k={3}
        onKChange={() => {}}
        randomLabel="Sortear"
        onRandom={() => {}}
        picker={{ point: { x: 30, y: 50 }, onPick, xLabel: "Tamanho", yLabel: "Vermelhidão" }}
      />,
    );
    expect(screen.getByLabelText(/Tamanho/)).toHaveValue(30);
    fireEvent.change(screen.getByLabelText(/Vermelhidão/), { target: { value: "150" } });
    expect(onPick).toHaveBeenLastCalledWith({ x: 30, y: 100 });
  });
});

describe("KnnControls: editar um campo", () => {
  const Picker = ({ initial }: { initial: { x: number; y: number } | null }) => {
    const [point, setPoint] = useState(initial);
    return (
      <>
        <KnnControls
          k={3}
          onKChange={() => {}}
          randomLabel="Sortear"
          onRandom={() => setPoint({ x: 10, y: 20 })}
          onClear={() => setPoint(null)}
          picker={{ point, onPick: setPoint, xLabel: "Tamanho", yLabel: "Vermelhidão" }}
        />
        <output aria-label="ponto">{point ? `${point.x},${point.y}` : "nenhum"}</output>
      </>
    );
  };

  it("deixa apagar o valor e digitar outro sem juntar os dígitos", async () => {
    const user = userEvent.setup();
    render(<Picker initial={{ x: 30, y: 50 }} />);
    const x = screen.getByLabelText(/Tamanho/);

    await user.clear(x);
    expect(x).toHaveValue(null);
    expect(screen.getByLabelText("ponto")).toHaveTextContent("30,50");

    await user.type(x, "70");
    expect(x).toHaveValue(70);
    expect(screen.getByLabelText("ponto")).toHaveTextContent("70,50");
  });

  it("ao sair do campo vazio, volta ao valor do ponto", async () => {
    const user = userEvent.setup();
    render(<Picker initial={{ x: 30, y: 50 }} />);
    const x = screen.getByLabelText(/Tamanho/);
    await user.clear(x);
    await user.tab();
    expect(x).toHaveValue(30);
  });

  it("acompanha o ponto quando ele muda por fora", async () => {
    const user = userEvent.setup();
    render(<Picker initial={null} />);
    await user.click(screen.getByRole("button", { name: "Sortear" }));
    expect(screen.getByLabelText(/Tamanho/)).toHaveValue(10);
    expect(screen.getByLabelText(/Vermelhidão/)).toHaveValue(20);
    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getByLabelText(/Tamanho/)).toHaveValue(null);
  });
});

describe("KnnPlot", () => {
  it("liga o ponto novo a cada vizinho e alcança o mais distante", () => {
    const { container } = render(
      <KnnPlot
        label="Gráfico"
        minWidth={300}
        xLabel="x"
        yLabel="y"
        created={{ x: 0, y: 0 }}
        neighbors={[
          { x: 3, y: 4 },
          { x: 6, y: 8 },
        ]}
        onPick={() => {}}
      >
        <circle data-testid="ponto" />
      </KnnPlot>,
    );
    const links = [...container.querySelectorAll("line")].filter(
      (l) => l.getAttribute("x1") === String(plotX(0)) && l.getAttribute("y1") === String(plotY(0)),
    );
    expect(links).toHaveLength(2);
    expect(container.querySelector("circle[stroke-dasharray]")).toHaveAttribute("r", "10");
    expect(screen.getByTestId("ponto")).toBeInTheDocument();
  });
});
