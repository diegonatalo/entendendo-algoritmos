"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { Legend, Stat, inputClass, primaryButton } from "@/components/ui";
import { binarySearch } from "@/lib/binary-search";
import { ArrayVisual } from "@/components/array";
import { useState } from "react";
import { useAnnounce } from "@/components/announcer";

export const BinarySearch = ({ explanation }: LessonProps) => {
  const [result, setResult] = useState<ReturnType<
    typeof binarySearch
  > | null>(null);
  const [target, setTarget] = useState(0);
  const announce = useAnnounce();

  function handleSearch(size: number, target: number) {
    const array = Array.from({ length: size }, (_, i) => i + 1);
    setTarget(target);
    const r = binarySearch(array, target);
    setResult(r);
    const tries = `${r.attempts} ${r.attempts === 1 ? "tentativa" : "tentativas"}`;
    announce(
      r.index !== -1
        ? `Encontrado em ${tries}, de no máximo ${r.maxAttempts}.`
        : `Não encontrado, depois de ${tries}.`,
    );
  }

  const found = result !== null && result.index !== -1;

  return (
    <LessonPage>
      <LessonHeader title="Busca binária" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Em um array ordenado de 1 até N, o algoritmo olha para o elemento do
          meio e descarta metade das opções a cada tentativa.
        </p>
      </LessonHeader>

      <form
        className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const size = Number(e.currentTarget.size.value);
          const target = Number(e.currentTarget.searchTarget.value);
          handleSearch(size, target);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Tamanho do array
            <input
              className={inputClass}
              name="size"
              type="number"
              min="1"
              max="1000"
              placeholder="Ex.: 100"
              required
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Número alvo
            <input
              className={inputClass}
              name="searchTarget"
              type="number"
              min="1"
              max="1000"
              placeholder="Ex.: 42"
              required
            />
          </label>
        </div>
        <button
          className={primaryButton}
          type="submit"
        >
          Buscar
        </button>
      </form>

      {result && (
        <section className="fade-up flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Resultado"
              value={found ? "Encontrado" : "Não encontrado"}
              tone={found ? "text-primary-ink-400" : "text-danger-ink-400"}
            />
            <Stat
              label="Tentativas usadas"
              value={String(result.attempts)}
              tone="text-step-ink-400"
            />
            <Stat
              label="Máximo possível"
              value={String(result.maxAttempts)}
              tone="text-zinc-100"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
            <Legend color="bg-step-500" text="Elemento do meio" />
            <Legend color="bg-primary-500" text="Alvo encontrado" />
            <Legend color="bg-zinc-800" text="Ainda em jogo" />
          </div>

          <ol className="flex flex-col gap-4">
            {result.steps.map((item) => (
              <li
                key={item.attempt}
                className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4"
              >
                <div className="flex items-center gap-2 text-sm">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold">
                    {item.attempt}
                  </span>
                  <span className="text-zinc-300">
                    Meio ={" "}
                    <span className="font-mono text-step-ink-400">
                      {item.middleValue}
                    </span>
                    {item.middleValue === target
                      ? " — é o alvo!"
                      : item.middleValue < target
                        ? " — menor que o alvo, descarta a esquerda"
                        : " — maior que o alvo, descarta a direita"}
                  </span>
                </div>
                <ArrayVisual
                  arr={item.currentArray}
                  middle={item.middleValue}
                  target={target}
                />
              </li>
            ))}
          </ol>
        </section>
      )}
    </LessonPage>
  );
};
