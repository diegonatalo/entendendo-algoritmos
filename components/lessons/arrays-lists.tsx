"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { useAnnounce } from "@/components/announcer";
import { ErrorMessage, ScrollArea, inputClass } from "@/components/ui";
import { insertCost, readCost, removeCost } from "@/lib/structures";
import { Operation, OperationResult } from "@/types/structures";
import { useId, useState } from "react";

const MAX = 12;

type Last = {
  operation: Operation;
  index: number;
  result: OperationResult;
};

const button =
  "cursor-pointer rounded-xl border border-zinc-700 px-4 py-2.5 text-sm text-zinc-200 transition-colors hover:border-primary-500/60 hover:text-primary-ink-300";

export const ArraysLists = ({ explanation }: LessonProps) => {
  const [values, setValues] = useState<number[]>([10, 20, 30, 40, 50]);
  const [last, setLast] = useState<Last | null>(null);
  const [error, setError] = useState<{ field: "position" | "value" | null; message: string } | null>(null);
  const errorId = useId();
  const announce = useAnnounce();

  const n = values.length;

  function show(next: Last) {
    setLast(next);
    const { array, list } = next.result;
    const steps = (n: number) => `${n} ${n === 1 ? "passo" : "passos"}`;
    announce(
      `Array, ${steps(array.steps)}: ${array.description} Lista encadeada, ${steps(list.steps)}: ${list.description}`,
    );
  }

  function reject(form: HTMLFormElement, field: "position" | "value", message: string) {
    setError({ field, message });
    form[field].focus();
  }

  function run(operation: Operation, form: HTMLFormElement) {
    const index = Number(form.position.value);
    const value = Number(form.value.value);
    const limit = operation === "insert" ? n : n - 1;

    // estes dois não são culpa de um campo: a mensagem basta
    if (n === 0 && operation !== "insert") {
      setError({ field: null, message: "A estrutura está vazia." });
      return;
    }
    if (n >= MAX && operation === "insert") {
      setError({ field: null, message: `No máximo ${MAX} itens.` });
      return;
    }
    if (!Number.isInteger(index) || index < 0 || index > limit) {
      reject(form, "position", `Escolha uma posição de 0 a ${limit}.`);
      return;
    }
    if (operation === "insert" && (form.value.value === "" || !Number.isFinite(value))) {
      reject(form, "value", "Digite o valor a inserir.");
      return;
    }
    setError(null);

    if (operation === "read") {
      show({ operation, index, result: readCost(n, index) });
    } else if (operation === "insert") {
      show({ operation, index, result: insertCost(n, index) });
      setValues([...values.slice(0, index), value, ...values.slice(index)]);
    } else {
      show({ operation, index, result: removeCost(n, index) });
      setValues(values.filter((_, i) => i !== index));
    }
  }

  // posições a destacar na estrutura já atualizada
  function marks(type: "array" | "list") {
    if (!last) return { traversed: new Set<number>(), changed: new Set<number>() };
    const { operation, index, result } = last;
    const touched = result[type].touched;

    if (operation === "read") {
      return { traversed: new Set(touched), changed: new Set([index]) };
    }
    if (type === "array") {
      return operation === "insert"
        ? { traversed: new Set(touched.map((t) => t + 1)), changed: new Set([index]) }
        : { traversed: new Set(touched.map((t) => t - 1)), changed: new Set<number>() };
    }
    return operation === "insert"
      ? { traversed: new Set(touched), changed: new Set([index]) }
      : {
          traversed: new Set(touched),
          changed: new Set(index > 0 ? [index - 1] : []),
        };
  }

  const marksArray = marks("array");
  const marksList = marks("list");

  const cellClass = (
    i: number,
    m: { traversed: Set<number>; changed: Set<number> },
  ) =>
    m.changed.has(i)
      ? "bg-step-500 font-semibold text-step-950"
      : m.traversed.has(i)
        ? "bg-info-surface text-info-ink-100 ring-1 ring-info-line-500"
        : "bg-zinc-800 text-zinc-200";

  return (
    <LessonPage>
      <LessonHeader title="Arrays e listas encadeadas" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Em um array os itens ficam lado a lado na memória; em uma lista
          encadeada cada nó aponta para o próximo e pode estar em qualquer
          lugar. Cada estrutura é boa em uma coisa: experimente ler, inserir e
          remover e compare os passos.
        </p>
      </LessonHeader>

      <form
        className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Posição (índice)
            <input
              className={inputClass}
              name="position"
              type="number"
              min={0}
              defaultValue={0}
              aria-invalid={error?.field === "position" || undefined}
              aria-describedby={error?.field === "position" ? errorId : undefined}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Valor (para inserir)
            <input
              className={inputClass}
              name="value"
              type="number"
              defaultValue={99}
              aria-invalid={error?.field === "value" || undefined}
              aria-describedby={error?.field === "value" ? errorId : undefined}
            />
          </label>
        </div>
        <ErrorMessage id={errorId} message={error?.message ?? ""} />
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={button}
            onClick={(e) => run("read", e.currentTarget.form!)}
          >
            Ler posição
          </button>
          <button
            type="button"
            className={button}
            onClick={(e) => run("insert", e.currentTarget.form!)}
          >
            Inserir na posição
          </button>
          <button
            type="button"
            className={button}
            onClick={(e) => run("remove", e.currentTarget.form!)}
          >
            Remover da posição
          </button>
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-full px-4 text-sm text-zinc-400 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-focus"
            onClick={() => {
              setValues([10, 20, 30, 40, 50]);
              setLast(null);
              setError(null);
              announce("Array e lista de volta ao começo.");
            }}
          >
            Reiniciar
          </button>
        </div>
      </form>

      <section className="fade-up flex flex-col gap-6">
        <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-info-surface ring-1 ring-info-line-500" />
            Percorrido ou deslocado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-step-500" />
            Item lido, inserido ou ponto de alteração
          </span>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Array</h2>
            {last && (
              <span className="font-mono text-lg text-step-ink-400">
                {last.result.array.steps}{" "}
                {last.result.array.steps === 1 ? "passo" : "passos"}
              </span>
            )}
          </div>
          <div className="flex flex-wrap">
            {values.length === 0 && (
              <span className="text-sm text-zinc-500">vazio</span>
            )}
            {values.map((v, i) => (
              <div key={i} className="flex flex-col items-center">
                <div
                  className={`flex h-11 min-w-12 items-center justify-center border border-zinc-700 px-2 font-mono text-sm transition-colors ${cellClass(i, marksArray)}`}
                >
                  {v}
                </div>
                <span className="mt-1 font-mono text-[10px] text-zinc-500">
                  {i}
                </span>
              </div>
            ))}
          </div>
          {last && (
            <p className="text-sm text-zinc-400">
              {last.result.array.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Lista encadeada</h2>
            {last && (
              <span className="font-mono text-lg text-info-ink-400">
                {last.result.list.steps}{" "}
                {last.result.list.steps === 1 ? "passo" : "passos"}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-y-3">
            {values.map((v, i) => (
              <div key={i} className="flex items-center">
                <div
                  className={`flex h-11 min-w-12 items-center justify-center rounded-lg px-3 font-mono text-sm transition-colors ${cellClass(i, marksList)}`}
                >
                  {v}
                </div>
                <span className="px-1.5 text-zinc-500">→</span>
              </div>
            ))}
            <span className="font-mono text-xs text-zinc-500">null</span>
          </div>
          {last && (
            <p className="text-sm text-zinc-400">
              {last.result.list.description}
            </p>
          )}
        </div>

        <ScrollArea label="Tabela de custos das operações" className="rounded-2xl border border-zinc-800 bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-950/60 font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Operação</th>
                <th className="px-4 py-3 font-medium">Array</th>
                <th className="px-4 py-3 font-medium">Lista encadeada</th>
              </tr>
            </thead>
            <tbody className="font-mono text-zinc-300">
              <tr className="border-t border-zinc-800">
                <td className="px-4 py-3 font-sans">Ler</td>
                <td className="px-4 py-3 text-primary-ink-400">O(1)</td>
                <td className="px-4 py-3 text-step-ink-400">O(n)</td>
              </tr>
              <tr className="border-t border-zinc-800">
                <td className="px-4 py-3 font-sans">Inserir</td>
                <td className="px-4 py-3 text-step-ink-400">O(n)</td>
                <td className="px-4 py-3 text-primary-ink-400">O(1)*</td>
              </tr>
              <tr className="border-t border-zinc-800">
                <td className="px-4 py-3 font-sans">Remover</td>
                <td className="px-4 py-3 text-step-ink-400">O(n)</td>
                <td className="px-4 py-3 text-primary-ink-400">O(1)*</td>
              </tr>
            </tbody>
          </table>
        </ScrollArea>
        <p className="text-xs text-zinc-500">
          * Na lista, inserir e remover são O(1) quando você já está na posição
          (por exemplo, no início). Chegar a uma posição do meio ainda exige
          percorrer os nós, como mostra a contagem de passos acima.
        </p>
      </section>
    </LessonPage>
  );
};
