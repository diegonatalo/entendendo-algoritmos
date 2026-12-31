"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { formatCost as format, isPathEdge } from "@/lib/paths";
import { cn } from "@/lib/cn";
import { dijkstra } from "@/lib/dijkstra";
import { WeightedGraph } from "@/types/dijkstra";
import { useState } from "react";
import { ScrollArea, Legend, Stat, StepControls, StepDescription, primaryButton } from "@/components/ui";
import { GraphView, type GraphEdge } from "@/components/graph-view";

// grafo do exemplo do livro (arestas dirigidas, com pesos)
const GRAPH: WeightedGraph = {
  inicio: { a: 6, b: 2 },
  a: { fim: 1 },
  b: { a: 3, fim: 5 },
  fim: {},
};

const START = "inicio";
const END = "fim";

const POSITIONS: Record<string, { x: number; y: number }> = {
  inicio: { x: 70, y: 150 },
  a: { x: 240, y: 50 },
  b: { x: 240, y: 250 },
  fim: { x: 410, y: 150 },
};

const RADIUS = 28;
const names = Object.keys(GRAPH);

const colorOfType = {
  start: "text-zinc-300",
  process: "text-step-ink-400",
  end: "text-primary-ink-400",
};

export const Dijkstra = ({ explanation }: LessonProps) => {
  const [result, setResult] = useState<ReturnType<
    typeof dijkstra
  > | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const step = result?.steps[currentStep];
  const final = step?.type === "end" && result?.path;

  const onPath = (name: string) => final && result.path?.includes(name);
  const edgeOnPath = (from: string, to: string) => !!final && isPathEdge(result.path, from, to);

  function nodeStyle(name: string) {
    if (onPath(name)) return "fill-primary-500 stroke-primary-line-300";
    if (step?.current === name) return "fill-step-500 stroke-step-line-300";
    if (step?.processed.includes(name))
      return "fill-info-surface stroke-info-line-500";
    return "fill-zinc-800 stroke-zinc-600";
  }

  function nodeText(name: string) {
    if (onPath(name)) return "fill-primary-950";
    if (step?.current === name) return "fill-step-950";
    return "fill-zinc-100";
  }

  return (
    <LessonPage>
      <LessonHeader title="Algoritmo de Dijkstra" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Encontra o caminho de menor custo em um grafo com pesos nas arestas.
          A cada passo, escolhe o nó mais barato ainda não processado e
          atualiza o custo dos vizinhos. Não funciona com pesos negativos.
        </p>
        <p className="text-sm text-zinc-500">
          O caminho com menos arestas (inicio → a → fim) não é o mais barato:
          veja como o algoritmo descobre isso.
        </p>
      </LessonHeader>

      <div className="fade-up">
        <button
          className={cn("w-full", primaryButton)}
          onClick={() => {
            setResult(dijkstra(GRAPH, START, END));
            setCurrentStep(0);
          }}
        >
          Executar de {START} até {END}
        </button>
      </div>

      {result && step && (
        <section className="fade-up flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Menor custo"
              value={
                result.totalCost !== null
                  ? String(result.totalCost)
                  : "—"
              }
              tone="text-primary-ink-400"
            />
            <Stat
              label="Caminho"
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
            <Legend color="bg-step-500" text="Nó mais barato (atual)" />
            <Legend color="bg-info-surface ring-1 ring-info-line-500" text="Já processado" />
            <Legend color="bg-primary-500" text="Caminho final" />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StepDescription className={`text-sm font-medium ${colorOfType[step.type]}`}>
                {step.description}
              </StepDescription>
              <StepControls currentStep={currentStep} total={result.steps.length} onChange={setCurrentStep} goToEnd={false} />
            </div>

            <GraphView
              label="Grafo ponderado do exemplo"
              width={480}
              height={300}
              radius={RADIUS}
              positions={POSITIONS}
              nodeFontSize={12}
              nodes={names.map((name) => ({
                name,
                className: nodeStyle(name),
                textClassName: nodeText(name),
              }))}
              edges={names.flatMap((from) =>
                Object.entries(GRAPH[from]).map(
                  ([to, weight]): GraphEdge => ({
                    from,
                    to,
                    label: weight,
                    tone: edgeOnPath(from, to) ? "path" : "idle",
                  }),
                ),
              )}
            />

            <ScrollArea label="Tabela de custos de cada nó">
              <table className="w-full text-left text-sm">
                <thead className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Nó</th>
                    <th className="py-2 pr-4 font-medium">Custo</th>
                    <th className="py-2 pr-4 font-medium">Pai</th>
                    <th className="py-2 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {names.map((name) => (
                    <tr key={name} className="border-t border-zinc-800">
                      <td className="py-2 pr-4 text-zinc-300">{name}</td>
                      <td
                        className={`py-2 pr-4 ${step.costs[name] === Infinity ? "text-zinc-500" : "text-step-ink-400"}`}
                      >
                        {format(step.costs[name])}
                      </td>
                      <td className="py-2 pr-4 text-zinc-400">
                        {step.parents[name] ?? "—"}
                      </td>
                      <td className="py-2 text-xs text-zinc-500">
                        {step.processed.includes(name)
                          ? "processado"
                          : "pendente"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
          </div>

          <ol className="flex flex-col gap-1 text-sm">
            {result.steps.map((p, i) => (
              <li key={i}>
                <button
                  aria-current={i === currentStep ? "step" : undefined}
                  onClick={() => setCurrentStep(i)}
                  className={`w-full cursor-pointer rounded-lg px-3 py-1.5 text-left transition-colors hover:bg-zinc-800/60 ${
                    i === currentStep
                      ? "bg-zinc-800 text-zinc-100"
                      : "text-zinc-500"
                  }`}
                >
                  <span className="mr-2 font-mono text-xs">{i + 1}.</span>
                  {p.description}
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
    </LessonPage>
  );
};
