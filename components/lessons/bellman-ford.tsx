"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { formatCost as fmt, isPathEdge } from "@/lib/paths";
import { bellmanFord, simpleDijkstra } from "@/lib/bellman-ford";
import { Edge } from "@/types/bellman-ford";
import { useState } from "react";
import { StepControls, StepDescription, Legend, Stat, primaryButton } from "@/components/ui";
import { GraphView, type GraphEdge } from "@/components/graph-view";

const NODES = ["inicio", "a", "b", "fim"];
const START = "inicio";
const END = "fim";

const BASE_EDGES: Edge[] = [
  { from: "inicio", to: "a", weight: 2 },
  { from: "inicio", to: "b", weight: 3 },
  { from: "b", to: "a", weight: -2 },
  { from: "a", to: "fim", weight: 4 },
  { from: "b", to: "fim", weight: 6 },
];

const CYCLE_EDGE: Edge = { from: "a", to: "b", weight: 1 };

const POSITIONS: Record<string, { x: number; y: number }> = {
  inicio: { x: 70, y: 150 },
  a: { x: 240, y: 50 },
  b: { x: 240, y: 250 },
  fim: { x: 410, y: 150 },
};

const RADIUS = 28;
const sameEdge = (x: Edge | null, y: Edge) =>
  x !== null && x.from === y.from && x.to === y.to;

export const BellmanFord = ({ explanation }: LessonProps) => {
  const [withCycle, setWithCycle] = useState(false);
  const [executed, setExecuted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const edges = withCycle ? [...BASE_EDGES, CYCLE_EDGE] : BASE_EDGES;
  const bf = bellmanFord(NODES, edges, START, END);
  const dj = simpleDijkstra(NODES, edges, START, END);

  const step = bf.steps[currentStep];
  const final = currentStep === bf.steps.length - 1;
  const showPath = final && bf.path;

  const onPath = (from: string, to: string) => !!showPath && isPathEdge(bf.path, from, to);

  return (
    <LessonPage>
      <LessonHeader title="Bellman-Ford" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          O Dijkstra assume que, ao processar um nó, o custo dele já é o
          menor possível. Com pesos negativos (um desconto, um reembolso) isso
          deixa de ser verdade. O Bellman-Ford não faz essa suposição: relaxa
          todas as arestas várias vezes e, se ainda melhorar depois do limite,
          há um ciclo negativo.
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
            Adicionar a aresta a → b (peso 1). Com b → a (−2), o ciclo a → b →
            a soma −1 e pode ser repetido para sempre.
          </span>
        </label>
        <button
          className={primaryButton}
          onClick={() => {
            setExecuted(true);
            setCurrentStep(0);
          }}
        >
          Comparar Dijkstra e Bellman-Ford
        </button>
      </div>

      {executed && (
        <section className="fade-up flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat
              label="Dijkstra encontrou"
              value={
                dj.path
                  ? `${dj.totalCost} (${dj.path.join(" → ")})`
                  : "sem caminho"
              }
              tone="text-step-ink-400"
              small
            />
            <Stat
              label="Bellman-Ford encontrou"
              value={
                bf.negativeCycle
                  ? "ciclo negativo: sem menor caminho"
                  : bf.path
                    ? `${bf.costs[END]} (${bf.path.join(" → ")})`
                    : "sem caminho"
              }
              tone={bf.negativeCycle ? "text-danger-ink-400" : "text-primary-ink-400"}
              small
            />
          </div>

          {!bf.negativeCycle && dj.totalCost !== null && dj.totalCost !== bf.costs[END] && (
            <p className="rounded-2xl border border-step-400/40 bg-step-400/10 px-4 py-3 text-sm text-step-ink-200">
              O Dijkstra errou: tratou o custo de &quot;a&quot; como final ao processá-lo e nunca
              reviu esse valor, então perdeu o caminho inicio → b → a → fim, mais barato
              por causa da aresta negativa.
            </p>
          )}

          <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
            <Legend color="bg-step-500" text="Aresta sendo relaxada" />
            <Legend color="bg-primary-500" text="Caminho final" />
            <Legend color="bg-danger-400" text="Peso negativo" />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StepDescription
                className={`text-sm font-medium ${step.improved ? "text-primary-ink-400" : "text-zinc-300"}`}
              >
                {step.description}
              </StepDescription>
              <StepControls currentStep={currentStep} total={bf.steps.length} onChange={setCurrentStep} />
            </div>
            <p className="text-xs text-zinc-500">
              Passo {currentStep + 1} de {bf.steps.length}
            </p>

            <GraphView
              label="Grafo com pesos negativos"
              width={480}
              height={300}
              radius={RADIUS}
              positions={POSITIONS}
              nodes={NODES.map((name) => {
                const inPath = Boolean(showPath && bf.path?.includes(name));
                return {
                  name,
                  className: inPath
                    ? "fill-primary-500 stroke-primary-line-300"
                    : "fill-zinc-800 stroke-zinc-600",
                  textClassName: inPath ? "fill-primary-950" : "fill-zinc-100",
                  value: {
                    text: fmt(step.costs[name]),
                    className: inPath ? "fill-primary-950" : "fill-step-ink-400",
                  },
                };
              })}
              edges={edges.map(
                (edge): GraphEdge => ({
                  from: edge.from,
                  to: edge.to,
                  label: edge.weight,
                  tone: sameEdge(step.edge, edge)
                    ? "current"
                    : onPath(edge.from, edge.to)
                      ? "path"
                      : "idle",
                  labelClassName:
                    edge.weight < 0 ? "fill-danger-mark-400" : "fill-zinc-400",
                }),
              )}
            />
            <p className="text-xs text-zinc-500">
              O número dentro de cada nó é o melhor custo conhecido até ali.
            </p>
          </div>
        </section>
      )}
    </LessonPage>
  );
};
