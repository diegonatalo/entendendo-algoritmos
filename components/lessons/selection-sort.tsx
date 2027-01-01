"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { formatCount, formatDecimal, formatList } from "@/lib/format";
import { cn } from "@/lib/cn";
import { readNumbers, randomNumbers } from "@/lib/input";
import { NumberListField } from "@/components/number-list-field";
import { Legend, primaryButton } from "@/components/ui";
import { selectionSort } from "@/lib/selection-sort";
import { useRef, useState } from "react";
import { useAnnounce } from "@/components/announcer";

const cell =
  "flex h-10 min-w-10 items-center justify-center rounded-lg px-2 font-mono text-sm tabular-nums";

export const SelectionSort = ({ explanation }: LessonProps) => {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<
    typeof selectionSort
  > | null>(null);
  const [error, setError] = useState("");
  const announce = useAnnounce();

  const field = useRef<HTMLInputElement>(null);

  function reject(message: string) {
    setError(message);
    setResult(null);
    field.current?.focus();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numbers = readNumbers(text);

    if (numbers.length === 0 || numbers.some((n) => !Number.isFinite(n))) {
      reject("Digite apenas números, separados por vírgula.");
      return;
    }
    if (numbers.length > 30) {
      reject("Use no máximo 30 números.");
      return;
    }
    setError("");
    const r = selectionSort(numbers);
    setResult(r);
    announce(
      `Lista ordenada: ${formatList(r.isSorted)}. ${formatCount(r.steps.length, "rodada", "rodadas")} e ${formatCount(r.comparisons, "comparação", "comparações")}.`,
    );
  }

  return (
    <LessonPage>
      <LessonHeader title="Ordenação por seleção" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          A cada rodada, o algoritmo percorre os itens que sobraram, encontra o
          menor e o move para a lista ordenada. Custo: O(n²).
        </p>
      </LessonHeader>

      <form
        className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
        onSubmit={handleSubmit}
      >
        <NumberListField
          ref={field}
          label="Números a ordenar"
          value={text}
          onChange={setText}
          error={error}
          placeholder="Ex.: 5, 3, 6, 2, 10"
          required
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setText(randomNumbers(10))}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-zinc-700 px-5 text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Gerar aleatório
          </button>
          <button
            type="submit"
            className={cn("flex-1", primaryButton)}
          >
            Ordenar
          </button>
        </div>
      </form>

      {result && (
        <section className="fade-up flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
              <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
                Rodadas
              </div>
              <div className="mt-1 text-2xl font-semibold text-step-ink-400">
                {result.steps.length}
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
              <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
                Comparações
              </div>
              <div className="mt-1 text-2xl font-semibold text-zinc-100">
                {result.comparisons}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
            <Legend color="bg-step-500" text="Menor da rodada" />
            <Legend color="bg-zinc-800" text="Ainda não ordenado" />
            <Legend color="bg-primary-500" text="Já ordenado" />
          </div>

          <ol className="flex flex-col gap-4">
            {result.steps.map((step) => (
              <li
                key={step.round}
                className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4"
              >
                <div className="flex items-center gap-2 text-sm">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold">
                    {step.round}
                  </span>
                  <span className="text-zinc-300">
                    Menor ={" "}
                    <span className="font-mono text-step-ink-400">
                      {formatDecimal(step.remainingItems[step.smallestIndex])}
                    </span>
                    {" — vai para a posição "}
                    {step.sortedSet.length + 1}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {step.sortedSet.map((n, i) => (
                    <div
                      key={`o${i}`}
                      className={`${cell} bg-primary-500/20 text-primary-ink-200`}
                    >
                      {formatDecimal(n)}
                    </div>
                  ))}
                  {step.remainingItems.map((n, i) => (
                    <div
                      key={`r${i}`}
                      className={`${cell} ${
                        i === step.smallestIndex
                          ? "bg-step-500 font-semibold text-step-950 ring-2 ring-step-line-300"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {formatDecimal(n)}
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          <div className="flex flex-col gap-3 rounded-2xl bg-primary-400/10 p-4">
            <div className="text-sm text-zinc-300">Resultado final</div>
            <div className="flex flex-wrap gap-1.5">
              {result.isSorted.map((n, i) => (
                <div key={i} className={`${cell} bg-primary-500 font-semibold text-primary-950`}>
                  {formatDecimal(n)}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </LessonPage>
  );
};
