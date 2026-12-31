"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { isPathEdge } from "@/lib/paths";
import { breadthFirstSearch } from "@/lib/breadth-first-search";
import { Graph } from "@/types/graph";
import { useState } from "react";
import { Legend, Stat, StepControls, StepDescription, inputClass, primaryButton } from "@/components/ui";
import { GraphView, type GraphEdge } from "@/components/graph-view";

// rede de amigos do exemplo do livro (arestas dirigidas)
const GRAPH: Graph = {
  voce: ["alice", "bob", "claire"],
  alice: ["peggy"],
  bob: ["anuj", "peggy"],
  claire: ["thom", "jonny"],
  anuj: [],
  peggy: [],
  thom: [],
  jonny: [],
};

const POSITIONS: Record<string, { x: number; y: number }> = {
  voce: { x: 70, y: 170 },
  alice: { x: 230, y: 50 },
  bob: { x: 230, y: 170 },
  claire: { x: 230, y: 290 },
  peggy: { x: 400, y: 50 },
  anuj: { x: 400, y: 150 },
  thom: { x: 400, y: 250 },
  jonny: { x: 400, y: 340 },
};

const RADIUS = 26;
const names = Object.keys(GRAPH);

const colorOfType = {
  start: "text-zinc-300",
  visit: "text-step-ink-400",
  ignores: "text-zinc-500",
  didFind: "text-primary-ink-400",
  end: "text-danger-ink-400",
};

export const BreadthFirstSearch = ({ explanation }: LessonProps) => {
  const [start, setStart] = useState("voce");
  const [target, setTarget] = useState("thom");
  const [result, setResult] = useState<ReturnType<
    typeof breadthFirstSearch
  > | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const step = result?.steps[currentStep];
  const onPath = (name: string) =>
    step?.type === "didFind" && result?.path?.includes(name);
  const edgeOnPath = (from: string, to: string) =>
    step?.type === "didFind" && isPathEdge(result?.path, from, to);

  function nodeStyle(name: string) {
    if (onPath(name)) return "fill-primary-500 stroke-primary-line-300";
    if (step && step.current === name) return "fill-step-500 stroke-step-line-300";
    if (step?.visitedSet.includes(name)) return "fill-info-surface stroke-info-line-500";
    if (step?.queue.includes(name))
      return "fill-pointer-surface stroke-pointer-line-400";
    return "fill-zinc-800 stroke-zinc-600";
  }

  function nodeText(name: string) {
    if (onPath(name)) return "fill-primary-950";
    if (step && step.current === name) return "fill-step-950";
    return "fill-zinc-100";
  }

  return (
    <LessonPage>
      <LessonHeader title="Busca em largura" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Em um grafo, a busca em largura usa uma fila para verificar primeiro
          os vizinhos diretos, depois os vizinhos dos vizinhos, e assim por
          diante. Assim encontra o caminho com menos arestas. Custo: O(V + E).
        </p>
      </LessonHeader>

      <form
        className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          setResult(breadthFirstSearch(GRAPH, start, target));
          setCurrentStep(0);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Começar em
            <select
              className={inputClass}
              value={start}
              onChange={(e) => setStart(e.target.value)}
            >
              {names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Procurar por
            <select
              className={inputClass}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            >
              {names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <button
          className={primaryButton}
          type="submit"
        >
          Buscar
        </button>
      </form>

      {result && step && (
        <section className="fade-up flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Caminho"
              value={
                result.path
                  ? result.path.join(" → ")
                  : "Não existe"
              }
              tone={result.path ? "text-primary-ink-400" : "text-danger-ink-400"}
              small
            />
            <Stat
              label="Arestas no caminho"
              value={result.path ? String(result.path.length - 1) : "—"}
              tone="text-step-ink-400"
            />
            <Stat
              label="Passo"
              value={`${currentStep + 1} / ${result.steps.length}`}
              tone="text-zinc-100"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
            <Legend color="bg-step-500" text="Sendo verificado" />
            <Legend color="bg-info-surface ring-1 ring-info-line-500" text="Já verificado" />
            <Legend color="bg-pointer-surface ring-1 ring-pointer-line-400" text="Na fila" />
            <Legend color="bg-primary-500" text="Caminho" />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StepDescription className={`text-sm font-medium ${colorOfType[step.type]}`}>
                {step.description}
              </StepDescription>
              <StepControls currentStep={currentStep} total={result.steps.length} onChange={setCurrentStep} goToEnd={false} />
            </div>

            <GraphView
              label="Grafo da rede de amigos"
              width={470}
              height={390}
              radius={RADIUS}
              positions={POSITIONS}
              nodes={names.map((name) => ({
                name,
                className: nodeStyle(name),
                textClassName: nodeText(name),
              }))}
              edges={names.flatMap((from) =>
                GRAPH[from].map(
                  (to): GraphEdge => ({
                    from,
                    to,
                    tone: edgeOnPath(from, to) ? "path" : "idle",
                  }),
                ),
              )}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <List title="Fila (próximo à esquerda)" items={step.queue} />
              <List title="Já verificados" items={step.visitedSet} />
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
    </LessonPage>
  );
};

const List = ({ title, items }: { title: string; items: string[] }) => {
  return (
    <div className="flex flex-col gap-2">
      <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
        {title}
      </div>
      <div className="flex min-h-9 flex-wrap gap-1.5">
        {items.length === 0 ? (
          <span className="text-xs text-zinc-500">vazia</span>
        ) : (
          items.map((n, i) => (
            <span
              key={i}
              className="rounded-lg bg-zinc-800 px-2.5 py-1.5 font-mono text-xs text-zinc-300"
            >
              {n}
            </span>
          ))
        )}
      </div>
    </div>
  );
};
