"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import {
  TARGET,
  KEY_LOCATIONS,
  searchKey,
  createBoxes,
} from "@/lib/boxes";
import { Box, BoxStep } from "@/types/boxes";
import { useState } from "react";
import { Legend, Stat, StepControls, StepDescription, inputClass, primaryButton } from "@/components/ui";

const BoxVisual = ({
  box,
  step,
  executed,
  foundAt,
}: {
  box: Box;
  step: BoxStep;
  executed: boolean;
  foundAt: string | null;
}) => {
  const atStep = step.current === box.id;
  const atEnd = step.type === "didFind" && foundAt === box.id;
  const isOpen = executed && step.stack.includes(box.id);
  const scanned = executed && step.scannedItems.includes(box.id);

  const style = atEnd
    ? "border-primary-500 bg-primary-500/10"
    : atStep && isOpen
      ? "border-step-500 bg-step-500/10"
      : isOpen
        ? "border-info-500/60 bg-info-500/5"
        : scanned
          ? "border-dashed border-zinc-600 bg-zinc-900/60"
          : "border-zinc-800 bg-zinc-900/40";

  return (
    <div className={`flex flex-col gap-2 rounded-xl border p-3 transition-colors ${style}`}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-zinc-200">📦 {box.name}</span>
        {box.items.map((item) => (
          <span
            key={item}
            className={`rounded-md px-2 py-0.5 font-mono text-xs ${
              item === TARGET
                ? "bg-primary-500 font-semibold text-primary-950"
                : "bg-zinc-800 text-zinc-400"
            }`}
          >
            {item === TARGET ? "🔑 chave" : item}
          </span>
        ))}
        {scanned && <span className="text-xs text-zinc-500">vasculhada</span>}
      </div>
      {box.boxes.length > 0 && (
        <div className="ml-4 flex flex-col gap-2 border-l border-zinc-800 pl-3">
          {box.boxes.map((child) => (
            <BoxVisual
              key={child.id}
              box={child}
              step={step}
              executed={executed}
              foundAt={foundAt}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const RecursionBoxes = ({ explanation }: LessonProps) => {
  const [location, setLocation] = useState<string>("azul2p");
  const [executed, setExecuted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const root = createBoxes(location === "nenhuma" ? null : location);
  const result = searchKey(root);
  const step = result.steps[currentStep];
  const final = currentStep === result.steps.length - 1;
  const nameOf = (id: string) => {
    const find = (c: Box): string | null =>
      c.id === id ? c.name : c.boxes.map(find).find((n) => n !== null) ?? null;
    return find(root) ?? id;
  };

  return (
    <LessonPage>
      <LessonHeader title="Caixas dentro de caixas" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          O exemplo clássico de recursão: procurar uma chave em uma caixa que
          contém outras caixas, que contêm outras. Em vez de controlar a
          lista de caixas por conta própria, a função se chama para cada
          caixa interna. Quando não há mais caixas dentro, é o caso base.
        </p>
      </LessonHeader>

      <div className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
        <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
          Onde está a chave?
          <select
            className={inputClass}
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setExecuted(false);
              setCurrentStep(0);
            }}
          >
            {KEY_LOCATIONS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
            <option value="nenhuma">Em nenhuma caixa</option>
          </select>
        </label>
        <button
          className={primaryButton}
          onClick={() => {
            setExecuted(true);
            setCurrentStep(0);
          }}
        >
          Procurar a chave
        </button>
      </div>

      <section className="fade-up flex flex-col gap-6">
        {executed && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Resultado"
              value={
                final
                  ? result.foundAt
                    ? "Encontrada"
                    : "Não encontrada"
                  : "Procurando…"
              }
              tone={final && !result.foundAt ? "text-danger-ink-400" : "text-primary-ink-400"}
            />
            <Stat
              label="Caixas abertas agora"
              value={String(step.stack.length)}
              tone="text-step-ink-400"
            />
            <Stat
              label="Passo"
              value={`${currentStep + 1} / ${result.steps.length}`}
              tone="text-zinc-100"
            />
          </div>
        )}

        <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
          <Legend color="bg-step-500" text="Caixa sendo vasculhada" />
          <Legend color="bg-info-500/40" text="Aberta, esperando as de dentro" />
          <Legend color="bg-zinc-700" text="Já vasculhada" />
          <Legend color="bg-primary-500" text="Achou" />
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
          {executed && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StepDescription
                className={`text-sm font-medium ${step.type === "didFind" ? "text-primary-ink-400" : "text-step-ink-400"}`}
              >
                {step.description}
              </StepDescription>
              <StepControls currentStep={currentStep} total={result.steps.length} onChange={setCurrentStep} />
            </div>
          )}

          <BoxVisual
            box={root}
            step={step}
            executed={executed}
            foundAt={result.foundAt}
          />

          {executed && (
            <div className="flex flex-col gap-2">
              <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
                Pilha de chamadas (a última é a caixa em uso)
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {step.stack.length === 0 ? (
                  <span className="text-xs text-zinc-500">vazia</span>
                ) : (
                  step.stack.map((id, i) => (
                    <span key={id} className="flex items-center gap-1.5">
                      {i > 0 && <span className="text-zinc-500">→</span>}
                      <span
                        className={`rounded-lg px-2.5 py-1.5 text-xs ${
                          i === step.stack.length - 1
                            ? "bg-step-500 font-semibold text-step-950"
                            : "bg-zinc-800 text-zinc-300"
                        }`}
                      >
                        {nameOf(id)}
                      </span>
                    </span>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </LessonPage>
  );
};
