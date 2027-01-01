"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { formatCount, formatDecimal, formatList } from "@/lib/format";
import { cn } from "@/lib/cn";
import { readNumbers, randomNumbers } from "@/lib/input";
import { NumberListField } from "@/components/number-list-field";
import { Legend, ScrollArea, Stat, inputClass, primaryButton } from "@/components/ui";
import { quicksort } from "@/lib/quicksort";
import { PivotStrategy, QuicksortNode } from "@/types/quicksort";
import { useRef, useState } from "react";
import { useAnnounce } from "@/components/announcer";

const cell =
  "flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 font-mono text-xs tabular-nums";

export const Quicksort = ({ explanation }: LessonProps) => {
  const [text, setText] = useState("");
  const [strategy, setStrategy] = useState<PivotStrategy>("middle");
  const [result, setResult] = useState<ReturnType<
    typeof quicksort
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
    if (numbers.length > 20) {
      reject("Use no máximo 20 números.");
      return;
    }
    setError("");
    const r = quicksort(numbers, strategy);
    setResult(r);
    announce(
      `Lista ordenada: ${formatList(r.isSorted)}. ${formatCount(r.comparisons, "comparação", "comparações")} e ${formatCount(r.depth, "nível", "níveis")} de recursão.`,
    );
  }

  return (
    <LessonPage>
      <LessonHeader title="Quicksort" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Dividir para conquistar: escolhe um pivô, separa os menores e os
          maiores e ordena cada lado recursivamente. Caso médio O(n log n);
          pior caso O(n²).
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
          placeholder="Ex.: 10, 5, 2, 3"
          required
        />
        <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
          Escolha do pivô
          <select
            className={inputClass}
            value={strategy}
            onChange={(e) => setStrategy(e.target.value as PivotStrategy)}
          >
            <option value="middle">Elemento do meio (recomendado)</option>
            <option value="first">
              Primeiro elemento (pior caso em listas ordenadas)
            </option>
          </select>
        </label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setText(randomNumbers(12))}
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
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Comparações"
              value={String(result.comparisons)}
              tone="text-step-ink-400"
            />
            <Stat
              label="Profundidade"
              value={String(result.depth)}
              tone="text-zinc-100"
            />
            <Stat
              label="Itens"
              value={String(result.isSorted.length)}
              tone="text-zinc-100"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
            <Legend color="bg-step-500" text="Pivô" />
            <Legend color="bg-info-500/30" text="Menores ou iguais (esquerda)" />
            <Legend color="bg-pointer-500/30" text="Maiores (direita)" />
            <Legend color="bg-zinc-800" text="Caso base" />
          </div>

          <ScrollArea label="Árvore do quicksort" className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex w-max min-w-full justify-center">
              <Tree node={result.root} />
            </div>
          </ScrollArea>

          <div className="flex flex-col gap-3 rounded-2xl bg-primary-400/10 p-4">
            <div className="text-sm text-zinc-300">Resultado final</div>
            <div className="flex flex-wrap gap-1.5">
              {result.isSorted.map((n, i) => (
                <div
                  key={i}
                  className={`${cell} bg-primary-500 font-semibold text-primary-950`}
                >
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

const Tree = ({
  node,
  side,
}: {
  node: QuicksortNode;
  side?: "smaller" | "larger";
}) => {
  // a cor do lado e a do pivô também em texto, para o leitor de tela (`relative`: sem ele, o texto
  // oculto da ponta de uma árvore larga alarga a página)
  const sideLabel = side && (
    <span className="sr-only">{side === "smaller" ? "Menores ou iguais: " : "Maiores: "}</span>
  );

  if (node.list.length === 0) {
    return (
      <div className="relative px-2 py-1 text-xs text-zinc-500">
        {sideLabel}∅
      </div>
    );
  }

  const leaf = node.pivot === undefined;
  const sideColor =
    side === "smaller"
      ? "border-info-500/40 bg-info-500/10"
      : side === "larger"
        ? "border-pointer-500/40 bg-pointer-500/10"
        : "border-zinc-700 bg-zinc-900";

  return (
    <div className="flex flex-col items-center gap-3 px-1.5">
      <div
        className={`relative flex flex-wrap justify-center gap-1 rounded-lg border p-1.5 ${leaf ? "border-zinc-800 bg-zinc-900" : sideColor}`}
      >
        {sideLabel}
        {node.list.map((n, i) => {
          return (
            <div
              key={i}
              className={`${cell} ${
                i === node.pivotIndex
                  ? "bg-step-500 font-semibold text-step-950"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {formatDecimal(n)}
              {i === node.pivotIndex && <span className="sr-only"> (pivô)</span>}
            </div>
          );
        })}
      </div>
      {!leaf && (
        <div className="flex items-start">
          {node.smallerOnes && <Tree node={node.smallerOnes} side="smaller" />}
          {node.largerOnes && <Tree node={node.largerOnes} side="larger" />}
        </div>
      )}
    </div>
  );
};
