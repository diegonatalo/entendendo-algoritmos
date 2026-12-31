"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { isPathEdge } from "@/lib/paths";
import { dijkstra } from "@/lib/dijkstra";
import { WeightedGraph } from "@/types/dijkstra";
import { useState } from "react";
import { ScrollArea, StepControls, StepDescription, Legend, Stat, primaryButton } from "@/components/ui";
import { GraphView, type GraphEdge } from "@/components/graph-view";

// cada aresta é uma troca: o peso é o dinheiro a pagar além do item entregue
const SWAPS: WeightedGraph = {
  livro: { LP: 5, pôster: 0 },
  LP: { baixo: 15, bateria: 20 },
  pôster: { baixo: 30, bateria: 35 },
  baixo: { piano: 20 },
  bateria: { piano: 10 },
  piano: {},
};

const POSITIONS: Record<string, { x: number; y: number }> = {
  livro: { x: 55, y: 150 },
  LP: { x: 205, y: 55 },
  pôster: { x: 205, y: 245 },
  baixo: { x: 355, y: 55 },
  bateria: { x: 355, y: 245 },
  piano: { x: 505, y: 150 },
};

const START = "livro";
const END = "piano";
const RADIUS = 30;
const names = Object.keys(SWAPS);

const colorOfType = {
  start: "text-zinc-300",
  process: "text-step-ink-400",
  end: "text-primary-ink-400",
};

const fmt = (cost: number) => (cost === Infinity ? "∞" : `R$ ${cost}`);

export const DijkstraSwaps = ({ explanation }: LessonProps) => {
  const [withCycle, setWithCycle] = useState(false);
  const [executed, setExecuted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // aresta que fecha um ciclo: LP → baixo → LP
  const graph: WeightedGraph = withCycle
    ? { ...SWAPS, baixo: { ...SWAPS.baixo, LP: 2 } }
    : SWAPS;

  const result = dijkstra(graph, START, END);
  const step = result.steps[currentStep];
  const final = currentStep === result.steps.length - 1;
  const showPath = final && result.path;

  const onPath = (name: string) => showPath && result.path?.includes(name);
  const edgeOnPath = (from: string, to: string) => !!showPath && isPathEdge(result.path, from, to);

  function nodeStyle(name: string) {
    if (!executed) return "fill-zinc-800 stroke-zinc-600";
    if (onPath(name)) return "fill-primary-500 stroke-primary-line-300";
    if (step.current === name) return "fill-step-500 stroke-step-line-300";
    if (step.processed.includes(name)) return "fill-info-surface stroke-info-line-500";
    return "fill-zinc-800 stroke-zinc-600";
  }

  return (
    <LessonPage>
      <LessonHeader title="Dijkstra: trocando um livro por um piano" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          O segundo exemplo do capítulo 7: você quer trocar um livro por um
          piano, passando por uma série de trocas, e cada troca exige pagar
          uma diferença em dinheiro. O caminho mais barato no grafo é a série
          de trocas mais econômica. O Dijkstra serve para qualquer custo, não
          só distância ou tempo, desde que não seja negativo.
        </p>
      </LessonHeader>

      <div className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={withCycle}
            onChange={(e) => {
              setWithCycle(e.target.checked);
              setExecuted(false);
              setCurrentStep(0);
            }}
            className="mt-0.5 h-5 w-5 shrink-0 accent-primary-400"
          />
          <span>
            Criar um ciclo: permitir trocar o baixo de volta por um LP (R$ 2).
            Um ciclo de custo positivo só gasta dinheiro à toa, então o
            Dijkstra o ignora.
          </span>
        </label>
        <button
          className={primaryButton}
          onClick={() => {
            setExecuted(true);
            setCurrentStep(0);
          }}
        >
          Achar as trocas mais baratas
        </button>
      </div>

      {executed && (
        <section className="fade-up flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Custo mínimo"
              value={result.totalCost !== null ? `R$ ${result.totalCost}` : "—"}
              tone="text-primary-ink-400"
            />
            <Stat
              label="Trocas"
              value={result.path ? result.path.join(" → ") : "—"}
              tone="text-zinc-100"
              small
            />
            <Stat
              label="Passo"
              value={`${currentStep + 1} / ${result.steps.length}`}
              tone="text-zinc-100"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
            <Legend color="bg-step-500" text="Item mais barato agora" />
            <Legend color="bg-info-surface ring-1 ring-info-line-500" text="Já processado" />
            <Legend color="bg-primary-500" text="Trocas escolhidas" />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StepDescription className={`text-sm font-medium ${colorOfType[step.type]}`}>{step.description}</StepDescription>
              <StepControls currentStep={currentStep} total={result.steps.length} onChange={setCurrentStep} />
            </div>

            <GraphView
              label="Grafo de trocas do livro até o piano"
              width={560}
              height={300}
              radius={RADIUS}
              positions={POSITIONS}
              className="mx-auto w-full max-w-2xl"
              edgeFontSize={12}
              labelAt={0.4}
              nodes={names.map((name) => {
                const dark = onPath(name) || step.current === name;
                return {
                  name,
                  className: nodeStyle(name),
                  textClassName: dark ? "fill-black" : "fill-zinc-100",
                  value: {
                    text: fmt(step.costs[name]),
                    className: dark ? "fill-black" : "fill-step-ink-400",
                  },
                };
              })}
              edges={names.flatMap((from) =>
                Object.entries(graph[from]).map(
                  ([to, weight]): GraphEdge => ({
                    from,
                    to,
                    label: weight,
                    tone: edgeOnPath(from, to) ? "path" : "idle",
                  }),
                ),
              )}
            />
            <p className="text-xs text-zinc-500">
              O número em cada seta é o dinheiro pago naquela troca; o valor
              dentro de cada item é o menor custo conhecido para chegar nele.
            </p>

            <ScrollArea label="Tabela de custos de cada item">
              <table className="w-full text-left text-sm">
                <thead className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Item</th>
                    <th className="py-2 pr-4 font-medium">Custo</th>
                    <th className="py-2 pr-4 font-medium">Veio de</th>
                    <th className="py-2 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {names.map((name) => (
                    <tr key={name} className="border-t border-zinc-800">
                      <td className="py-2 pr-4 text-zinc-300">{name}</td>
                      <td className={`py-2 pr-4 ${step.costs[name] === Infinity ? "text-zinc-500" : "text-step-ink-400"}`}>
                        {fmt(step.costs[name])}
                      </td>
                      <td className="py-2 pr-4 text-zinc-400">{step.parents[name] ?? "—"}</td>
                      <td className="py-2 text-xs text-zinc-400">
                        {step.processed.includes(name) ? "processado" : "pendente"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
          </div>

        </section>
      )}
    </LessonPage>
  );
};
