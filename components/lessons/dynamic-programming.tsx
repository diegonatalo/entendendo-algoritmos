"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { ScrollArea, Stat, StepControls, StepDescription, primaryButton } from "@/components/ui";
import { knapsack, greedyKnapsack } from "@/lib/knapsack";
import { KnapsackItem } from "@/types/knapsack";
import { useState } from "react";

type Example = {
  title: string;
  description: string;
  capacity: number;
  items: KnapsackItem[];
};

const EXAMPLES: Example[] = [
  {
    title: "Mochila do livro",
    description: "Capacidade de 4 kg. Qual combinação vale mais?",
    capacity: 4,
    items: [
      { name: "Violão", weight: 1, value: 1500 },
      { name: "Som", weight: 4, value: 3000 },
      { name: "Notebook", weight: 3, value: 2000 },
    ],
  },
  {
    title: "Guloso erra aqui",
    description:
      "Capacidade de 6 kg. O item mais valioso ocupa quase tudo e impede combinações melhores.",
    capacity: 6,
    items: [
      { name: "Monitor", weight: 5, value: 1000 },
      { name: "Tablet", weight: 3, value: 700 },
      { name: "Câmera", weight: 3, value: 700 },
    ],
  },
];

const money = (n: number) => `R$ ${n.toLocaleString("pt-BR")}`;

export const DynamicProgramming = ({ explanation }: LessonProps) => {
  const [index, setIndex] = useState(0);
  const [executed, setExecuted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const example = EXAMPLES[index];
  const dp = knapsack(example.items, example.capacity);
  const greedyResult = greedyKnapsack(example.items, example.capacity);

  const total = dp.steps.length;
  const step = dp.steps[currentStep];
  const final = currentStep === total - 1;

  const columns = Array.from({ length: example.capacity }, (_, i) => i + 1);

  return (
    <LessonPage>
      <LessonHeader title="Programação dinâmica" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Resolve um problema grande combinando respostas de subproblemas
          menores, guardadas em uma tabela. Exemplo: o problema da mochila —
          qual conjunto de itens cabe e vale mais?
        </p>
      </LessonHeader>

      <div className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((e, i) => (
            <button
              key={e.title}
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i);
                setExecuted(false);
                setCurrentStep(0);
              }}
              className={`cursor-pointer rounded-xl border px-4 py-2 text-sm transition-colors ${
                i === index
                  ? "border-primary-500/60 bg-primary-500/10 text-primary-ink-300"
                  : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              {e.title}
            </button>
          ))}
        </div>
        <p className="text-sm text-zinc-400">{example.description}</p>
        <ul className="grid gap-2 sm:grid-cols-3">
          {example.items.map((item) => (
            <li
              key={item.name}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm"
            >
              <div className="font-medium text-zinc-200">{item.name}</div>
              <div className="font-mono text-xs text-zinc-500">
                {item.weight} kg · {money(item.value)}
              </div>
            </li>
          ))}
        </ul>
        <button
          className={primaryButton}
          onClick={() => {
            setExecuted(true);
            setCurrentStep(0);
          }}
        >
          Preencher a tabela
        </button>
      </div>

      {executed && (
        <section className="fade-up flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Melhor valor (dinâmica)"
              value={money(dp.totalValue)}
              tone="text-primary-ink-400"
            />
            <Stat
              label="Guloso (maior valor)"
              value={money(greedyResult.totalValue)}
              tone="text-step-ink-400"
            />
            <Stat
              label="Célula"
              value={`${currentStep + 1} / ${total}`}
              tone="text-zinc-100"
            />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StepDescription
                className={`text-sm font-medium ${step.usedItem ? "text-step-ink-400" : "text-zinc-300"}`}
              >
                {step.description}
              </StepDescription>
              <StepControls currentStep={currentStep} total={total} onChange={setCurrentStep} />
            </div>

            <ScrollArea label="Tabela da mochila">
              <table className="w-full border-separate border-spacing-1 text-center text-sm">
                <thead>
                  <tr className="text-xs text-zinc-500">
                    <th />
                    {columns.map((c) => (
                      <th key={c} className="px-2 py-1 font-medium">
                        {c} kg
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {example.items.map((item, i) => (
                    <tr key={item.name}>
                      <th className="whitespace-nowrap pr-3 text-right text-xs font-medium text-zinc-400">
                        {item.name}
                      </th>
                      {columns.map((c, j) => {
                        const order = i * example.capacity + j;
                        const filled = order <= currentStep;
                        const current = order === currentStep;
                        const chosen =
                          final &&
                          dp.chosenCells.some(
                            ([li, co]) => li === i && co === j,
                          );
                        return (
                          <td
                            key={c}
                            className={`rounded-lg px-2 py-2.5 font-mono text-xs tabular-nums transition-colors ${
                              chosen
                                ? "bg-primary-500 font-semibold text-primary-950"
                                : current
                                  ? "bg-step-500 font-semibold text-step-950"
                                  : filled
                                    ? "bg-zinc-800 text-zinc-200"
                                    : "bg-zinc-900 text-zinc-700"
                            }`}
                          >
                            {filled ? dp.table[i][j].toLocaleString("pt-BR") : "·"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
            <p className="text-xs text-zinc-500">
              Cada célula = melhor valor usando os itens até aquela linha em uma
              mochila daquele tamanho. Em verde: células em que o item entrou
              na solução final.
            </p>
          </div>

          {final && (
            <div
              className={`flex flex-col gap-2 rounded-2xl border p-4 text-sm ${
                dp.totalValue > greedyResult.totalValue
                  ? "border-step-500/40 bg-step-500/10 text-zinc-200"
                  : "border-primary-500/30 bg-primary-500/5 text-zinc-300"
              }`}
            >
              <div className="font-medium">
                {dp.totalValue > greedyResult.totalValue
                  ? "A programação dinâmica achou uma solução melhor que o guloso."
                  : "Aqui o guloso chegou ao mesmo valor."}
              </div>
              <div className="text-zinc-400">
                Dinâmica: {dp.chosenSet.join(" + ")} ({money(dp.totalValue)}
                ). Guloso: {greedyResult.chosenSet.join(" + ")} (
                {money(greedyResult.totalValue)}).
              </div>
            </div>
          )}
        </section>
      )}
    </LessonPage>
  );
};
