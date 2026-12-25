"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { ScrollArea, Stat, StepControls, StepDescription, inputMono, primaryButton, ErrorMessage } from "@/components/ui";
import { commonSubstring } from "@/lib/common-substring";
import { SubstringMode } from "@/types/substring";
import { useId, useState } from "react";

const MAX_LETTERS = 10;

const MODES: Record<SubstringMode, { title: string; explanation: string }> = {
  substring: {
    title: "Subcadeia (consecutiva)",
    explanation:
      "Letras em comum lado a lado, sem buracos. Letras diferentes zeram a célula. É o exemplo do livro.",
  },
  subsequence: {
    title: "Subsequência (com buracos)",
    explanation:
      "Letras em comum na mesma ordem, mas podem estar separadas. Letras diferentes herdam o maior valor entre cima e esquerda.",
  },
};

type Execution = {
  a: string;
  b: string;
  mode: SubstringMode;
  data: ReturnType<typeof commonSubstring>;
};

export const CommonSubstring = ({ explanation }: LessonProps) => {
  const [mode, setMode] = useState<SubstringMode>("substring");
  const [execution, setExecution] = useState<Execution | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [invalid, setInvalid] = useState({ a: false, b: false });
  const errorId = useId();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const a = String(form.get("palavraA") ?? "").trim().toLowerCase();
    const b = String(form.get("palavraB") ?? "").trim().toLowerCase();

    const wrong = { a: !a || a.length > MAX_LETTERS, b: !b || b.length > MAX_LETTERS };
    setInvalid(wrong);
    if (wrong.a || wrong.b) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${wrong.a ? "palavraA" : "palavraB"}"]`)?.focus();
      return;
    }
    setExecution({ a, b, mode, data: commonSubstring(a, b, mode) });
    setCurrentStep(0);
  }

  const data = execution?.data;
  const total = data?.steps.length ?? 0;
  const step = data?.steps[currentStep];
  const final = currentStep === total - 1;

  return (
    <LessonPage>
      <LessonHeader title="Subcadeia comum" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Outra aplicação da programação dinâmica: comparar duas palavras. Cada
          célula da tabela compara uma letra de cada palavra e reaproveita
          respostas anteriores. É a ideia por trás de corretores ortográficos e
          da comparação de DNA.
        </p>
      </LessonHeader>

      <form
        className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-wrap gap-2">
          {(Object.keys(MODES) as SubstringMode[]).map((m) => (
            <button
              type="button"
              key={m}
              aria-pressed={m === mode}
              onClick={() => setMode(m)}
              className={`cursor-pointer rounded-xl border px-4 py-2 text-sm transition-colors ${
                m === mode
                  ? "border-primary-500/60 bg-primary-500/10 text-primary-ink-300"
                  : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              {MODES[m].title}
            </button>
          ))}
        </div>
        <p className="text-sm text-zinc-400">{MODES[mode].explanation}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Primeira palavra (linhas)
            <input
              className={inputMono}
              name="palavraA"
              defaultValue="hish"
              aria-invalid={invalid.a || undefined}
              aria-describedby={invalid.a ? errorId : undefined}
              maxLength={MAX_LETTERS}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Segunda palavra (colunas)
            <input
              className={inputMono}
              name="palavraB"
              defaultValue="fish"
              aria-invalid={invalid.b || undefined}
              aria-describedby={invalid.b ? errorId : undefined}
              maxLength={MAX_LETTERS}
            />
          </label>
        </div>
        <ErrorMessage
          id={errorId}
          message={invalid.a || invalid.b ? `Digite duas palavras de 1 a ${MAX_LETTERS} letras.` : ""}
        />
        <button
          className={primaryButton}
          type="submit"
        >
          Preencher a tabela
        </button>
      </form>

      {execution && data && step && (
        <section className="fade-up flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label={
                execution.mode === "substring"
                  ? "Maior subcadeia"
                  : "Maior subsequência"
              }
              value={data.result ? `"${data.result}"` : "nenhuma"}
              tone="text-primary-ink-400"
            />
            <Stat
              label="Tamanho"
              value={String(data.result.length)}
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
                className={`font-mono text-sm ${step.equal ? "text-step-ink-400" : "text-zinc-300"}`}
              >
                {step.description}
              </StepDescription>
              <StepControls currentStep={currentStep} total={total} onChange={setCurrentStep} />
            </div>

            <ScrollArea label="Tabela que compara as duas palavras">
              <table className="mx-auto border-separate border-spacing-1 text-center">
                <thead>
                  <tr>
                    <th />
                    {execution.b.split("").map((letter, j) => (
                      <th
                        key={j}
                        className="h-8 w-10 font-mono text-sm font-medium text-zinc-400"
                      >
                        {letter}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {execution.a.split("").map((letter, i) => (
                    <tr key={i}>
                      <th className="pr-2 font-mono text-sm font-medium text-zinc-400">
                        {letter}
                      </th>
                      {execution.b.split("").map((_, j) => {
                        const order = i * execution.b.length + j;
                        const filled = order <= currentStep;
                        const current = order === currentStep;
                        const ofResult =
                          final &&
                          data.resultCells.some(
                            ([li, co]) => li === i && co === j,
                          );
                        return (
                          <td
                            key={j}
                            className={`h-10 w-10 rounded-lg font-mono text-sm tabular-nums transition-colors ${
                              ofResult
                                ? "bg-primary-500 font-semibold text-primary-950"
                                : current
                                  ? "bg-step-500 font-semibold text-step-950"
                                  : filled
                                    ? "bg-zinc-800 text-zinc-200"
                                    : "bg-zinc-900 text-zinc-700"
                            }`}
                          >
                            {filled ? data.table[i][j] : "·"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
            <p className="text-xs text-zinc-500">
              Em verde, no final: as células que formam a resposta.
            </p>
          </div>
        </section>
      )}
    </LessonPage>
  );
};
