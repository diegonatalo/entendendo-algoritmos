"use client";

import { dijkstra } from "@/lib/dijkstra";
import { WeightedGraph } from "@/types/dijkstra";
import { useState } from "react";
import { Explanation } from "@/components/explanation";
import { CODES } from "@/lib/codes";
import { EXPLANATIONS } from "@/lib/explanations";
import { Legend, Stat, StepControls, StepDescription } from "@/components/ui";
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
  process: "text-amber-400",
  end: "text-emerald-400",
};

const format = (cost: number) => (cost === Infinity ? "∞" : String(cost));

export const Dijkstra = () => {
  const [result, setResult] = useState<ReturnType<
    typeof dijkstra
  > | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const step = result?.steps[currentStep];
  const final = step?.type === "end" && result?.path;

  const onPath = (name: string) => final && result.path?.includes(name);
  const edgeOnPath = (from: string, to: string) => {
    if (!final || !result.path) return false;
    const i = result.path.indexOf(from);
    return i !== -1 && result.path[i + 1] === to;
  };

  function nodeStyle(name: string) {
    if (onPath(name)) return "fill-emerald-500 stroke-emerald-300";
    if (step?.current === name) return "fill-amber-500 stroke-amber-300";
    if (step?.processed.includes(name))
      return "fill-sky-900 stroke-sky-500";
    return "fill-zinc-800 stroke-zinc-600";
  }

  function nodeText(name: string) {
    if (onPath(name)) return "fill-emerald-950";
    if (step?.current === name) return "fill-amber-950";
    return "fill-zinc-100";
  }

  return (
    <main id="conteudo" className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-5 pb-14 pt-5 sm:px-10">
      <header className="fade-up flex flex-col gap-4">
        <h1 className="text-5xl font-extrabold leading-[0.95] tracking-tighter text-balance sm:text-6xl">
          Algoritmo de Dijkstra
        </h1>
        <p className="max-w-3xl text-lg text-zinc-400">
          Encontra o caminho de menor custo em um grafo com pesos nas arestas.
          A cada passo, escolhe o nó mais barato ainda não processado e
          atualiza o custo dos vizinhos. Não funciona com pesos negativos.
        </p>
        <p className="text-sm text-zinc-500">
          O caminho com menos arestas (inicio → a → fim) não é o mais barato:
          veja como o algoritmo descobre isso.
        </p>
        <Explanation
          simple={EXPLANATIONS.dijkstra.simple}
          technique={EXPLANATIONS.dijkstra.technique}
          code={CODES.dijkstra}
        />
      </header>

      <div className="fade-up">
        <button
          className="w-full inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-emerald-400 px-6 font-semibold text-emerald-950 transition hover:-translate-y-0.5 hover:bg-emerald-300 hover:shadow-[0_14px_34px_-12px_rgb(52_211_153/0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 active:translate-y-0 active:bg-emerald-500"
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
              tone="text-emerald-400"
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
            <Legend color="bg-amber-500" text="Nó mais barato (atual)" />
            <Legend color="bg-sky-900 ring-1 ring-sky-500" text="Já processado" />
            <Legend color="bg-emerald-500" text="Caminho final" />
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

            <div className="overflow-x-auto">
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
                        className={`py-2 pr-4 ${step.costs[name] === Infinity ? "text-zinc-500" : "text-amber-400"}`}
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
            </div>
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
    </main>
  );
};
