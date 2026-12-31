"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { formatDecimal, formatList } from "@/lib/format";
import { readNumbers } from "@/lib/input";
import { euclid, recursiveSum } from "@/lib/euclid";
import { useId, useRef, useState } from "react";
import { useAnnounce } from "@/components/announcer";
import { NumberListField } from "@/components/number-list-field";
import { StepControls, StepDescription, Stat, primaryButton, inputClass, ErrorMessage } from "@/components/ui";

const MAX_MEASURE = 2000;

/** Acima disso, o quadrado do passo fica com menos de uns 4 px no desenho. */
const MAX_VISIBLE_RATIO = 120;

const isMeasure = (n: number) => Number.isInteger(n) && n >= 1 && n <= MAX_MEASURE;

/** A cor de cada passo. O contorno é sempre cheio: com o preenchimento claro dos passos anteriores, é ele que se vê. */
const PALETTE = [
  "fill-primary-line-400 stroke-primary-line-400",
  "fill-info-line-400 stroke-info-line-400",
  "fill-pointer-line-400 stroke-pointer-line-400",
  "fill-step-line-400 stroke-step-line-400",
  "fill-alert-line-400 stroke-alert-line-400",
  "fill-extra-line-400 stroke-extra-line-400",
];

export const DivideAndConquer = ({ explanation }: LessonProps) => {
  const [measures, setMeasures] = useState<{ width: number; height: number } | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [invalidMeasures, setInvalidMeasures] = useState({ width: false, height: false });

  const [listText, setListText] = useState("2, 4, 6");
  const [list, setList] = useState([2, 4, 6]);
  const [listError, setListError] = useState("");
  const listField = useRef<HTMLInputElement>(null);
  const terrainErrorId = useId();
  const announce = useAnnounce();

  const result = measures ? euclid(measures.width, measures.height) : null;
  const step = result?.steps[currentStep];
  const calls = recursiveSum(list);

  function handleTerrain(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const width = Number(form.get("width"));
    const height = Number(form.get("height"));
    const invalid = { width: !isMeasure(width), height: !isMeasure(height) };
    setInvalidMeasures(invalid);
    if (invalid.width || invalid.height) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${invalid.width ? "width" : "height"}"]`)?.focus();
      return;
    }
    setMeasures({ width, height });
    setCurrentStep(0);
  }

  function handleList(e: React.FormEvent) {
    e.preventDefault();
    const numbers = readNumbers(listText);
    if (numbers.length > 8 || numbers.some((n) => !Number.isFinite(n))) {
      setListError("Digite até 8 números, separados por vírgula.");
      listField.current?.focus();
      return;
    }
    setListError("");
    setList(numbers);
    const sum = recursiveSum(numbers);
    announce(`A soma é ${formatDecimal(sum[0].result)}, com ${sum.length} ${sum.length === 1 ? "chamada" : "chamadas"}.`);
  }

  return (
    <LessonPage gap="gap-12">
      <LessonHeader title="Dividir para conquistar" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Uma técnica recursiva para resolver problemas: (1) descubra o caso
          base mais simples; (2) reduza o problema até ele virar o caso base.
          O quicksort usa essa técnica. Aqui estão os dois exemplos que o livro
          usa para introduzi-la.
        </p>
      </LessonHeader>

      <section className="fade-up flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold">1. O terreno e o algoritmo de Euclides</h2>
          <p className="text-sm text-zinc-400">
            Divida um terreno retangular em quadrados iguais, os maiores
            possíveis. Caso base: quando um lado divide o outro, o terreno já é
            feito de quadrados iguais. Senão, corte o maior quadrado que cabe e
            repita com a sobra. O lado final é o maior divisor comum (MDC) das
            duas medidas.
          </p>
        </div>

        <form
          className="flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
          onSubmit={handleTerrain}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
              Largura
              <input
                className={inputClass}
                name="width"
                type="number"
                min={1}
                max={MAX_MEASURE}
                defaultValue={1680}
                aria-invalid={invalidMeasures.width || undefined}
                aria-describedby={invalidMeasures.width ? terrainErrorId : undefined}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
              Altura
              <input
                className={inputClass}
                name="height"
                type="number"
                min={1}
                max={MAX_MEASURE}
                defaultValue={640}
                aria-invalid={invalidMeasures.height || undefined}
                aria-describedby={invalidMeasures.height ? terrainErrorId : undefined}
              />
            </label>
          </div>
          <ErrorMessage
            id={terrainErrorId}
            message={invalidMeasures.width || invalidMeasures.height ? `Use números inteiros de 1 a ${MAX_MEASURE}.` : ""}
          />
          <button className={primaryButton} type="submit">
            Dividir o terreno
          </button>
        </form>

        {result && measures && step && (
          <div className="flex flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat
                label="MDC"
                value={String(result.gcd)}
                tone="text-primary-ink-400"
              />
              <Stat
                label="Quadrados no fim"
                value={String(result.squares.length)}
                tone="text-step-ink-400"
              />
              <Stat
                label="Passo"
                value={`${currentStep + 1} / ${result.steps.length}`}
                tone="text-zinc-100"
              />
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StepDescription className="text-sm font-medium text-step-ink-400">{step.description}</StepDescription>
                <StepControls currentStep={currentStep} total={result.steps.length} onChange={setCurrentStep} />
              </div>

              <svg
                viewBox={`0 0 ${measures.width} ${measures.height}`}
                className="mx-auto max-h-96 w-full max-w-xl rounded-lg bg-zinc-950"
                role="img"
                aria-label="Terreno dividido em quadrados"
              >
                {result.squares
                  .filter((q) => q.step <= currentStep)
                  .map((q, i) => {
                    // o recuo deixa uma fresta do fundo entre quadrados vizinhos da mesma cor
                    const inset = Math.min(Math.max(measures.width, measures.height) / 300, q.side / 4);
                    return (
                      <rect
                        key={i}
                        x={q.x + inset}
                        y={q.y + inset}
                        width={q.side - 2 * inset}
                        height={q.side - 2 * inset}
                        className={PALETTE[q.step % PALETTE.length]}
                        fillOpacity={q.step === currentStep ? 0.95 : 0.45}
                        strokeWidth={inset}
                      />
                    );
                  })}
              </svg>
              {Math.max(measures.width, measures.height) > MAX_VISIBLE_RATIO * step.side && (
                <p className="text-sm text-step-ink-400">
                  Neste passo, os quadrados de {step.side}×{step.side} são pequenos demais para aparecer no desenho.
                  A conta continua certa.
                </p>
              )}
              <p className="text-xs text-zinc-500">
                O quadrado novo de cada passo aparece mais forte; os anteriores
                ficam mais claros.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="fade-up flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold">2. Soma recursiva de uma lista</h2>
          <p className="text-sm text-zinc-400">
            Caso base: a lista vazia soma 0. Caso recursivo: o primeiro item
            mais a soma do resto. A recursão desce até a lista vazia e depois os
            resultados voltam somando.
          </p>
        </div>

        <form
          className="flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
          onSubmit={handleList}
        >
          <NumberListField
            ref={listField}
            label="Números a somar"
            value={listText}
            onChange={setListText}
            error={listError}
            placeholder="Ex.: 2, 4, 6"
          />
          <button className={primaryButton} type="submit">
            Somar recursivamente
          </button>
        </form>

        <ol className="flex flex-col gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 font-mono text-sm wrap-break-word">
          {calls.map((c) => {
            const [first, ...remainder] = c.list;
            const base = c.list.length === 0;
            return (
              <li
                key={c.depth}
                style={{ paddingLeft: `${c.depth * 1.25}rem` }}
                className={base ? "text-info-ink-400" : "text-zinc-300"}
              >
                soma([{formatList(c.list)}]) ={" "}
                {base ? (
                  <span>0 <span className="text-zinc-500">(caso base)</span></span>
                ) : (
                  <span>
                    {formatDecimal(first)} + soma([{formatList(remainder)}]) ={" "}
                    <span className="text-primary-ink-400">{formatDecimal(c.result)}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </LessonPage>
  );
};
