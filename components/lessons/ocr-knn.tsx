"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import {
  HEIGHT,
  WIDTH,
  digitModel,
  recognizeDigit,
} from "@/lib/ocr";
import { formatCount } from "@/lib/format";
import { useState } from "react";
import { useAnnounceChange } from "@/components/announcer";
import { Stat } from "@/components/ui";

const EMPTY = Array(WIDTH * HEIGHT).fill(0);

const MiniGrid = ({ pixels }: { pixels: number[] }) => {
  return (
    <div
      className="grid gap-px"
      style={{ gridTemplateColumns: `repeat(${WIDTH}, 0.5rem)` }}
      aria-hidden
    >
      {pixels.map((p, i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-[1px] ${p ? "bg-zinc-200" : "bg-zinc-800"}`}
        />
      ))}
    </div>
  );
};

export const OcrKnn = ({ explanation }: LessonProps) => {
  const [pixels, setPixels] = useState<number[]>(digitModel(3));
  const [k, setK] = useState(5);

  const empty = pixels.every((p) => p === 0);
  const result = empty ? null : recognizeDigit(pixels, k);
  const maxVotes = result ? Math.max(...result.votes) : 1;
  useAnnounceChange(
    result
      ? `Dígito reconhecido: ${result.digit}, com ${result.votes[result.digit]} de ${formatCount(k, "voto", "votos")}.`
      : "Grade vazia: nenhum dígito para reconhecer.",
  );

  return (
    <LessonPage>
      <LessonHeader title="OCR com KNN" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          OCR é reconhecer caracteres em imagens. O livro mostra que o KNN
          resolve isso: cada imagem vira uma lista de características (aqui,
          os 35 pixels de uma grade 5 × 7) e o dígito é o mais comum entre as
          imagens de treino mais parecidas. Desenhe um número e veja quem são
          os vizinhos.
        </p>
      </LessonHeader>

      <section className="fade-up grid gap-6 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
          <div className="text-sm text-zinc-300">Clique nos quadrados para desenhar</div>
          <div
            role="group"
            aria-label={`Desenho: grade de ${HEIGHT} linhas por ${WIDTH} colunas`}
            className="mx-auto grid gap-1"
            style={{ gridTemplateColumns: `repeat(${WIDTH}, 2.5rem)` }}
          >
            {pixels.map((p, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Linha ${Math.floor(i / WIDTH) + 1}, coluna ${(i % WIDTH) + 1}`}
                aria-pressed={p === 1}
                onClick={() => setPixels(pixels.map((v, j) => (j === i ? 1 - v : v)))}
                className={`h-10 w-10 cursor-pointer rounded-md border transition-colors ${
                  p
                    ? "border-primary-400 bg-primary-500"
                    : "border-zinc-700 bg-zinc-900 hover:border-zinc-500"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
              Começar de um dígito
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 10 }, (_, d) => (
                <button
                  key={d}
                  onClick={() => setPixels(digitModel(d))}
                  className="h-9 w-9 cursor-pointer rounded-full border border-zinc-700 font-mono text-sm text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
                >
                  {d}
                </button>
              ))}
              <button
                onClick={() => setPixels(EMPTY)}
                className="cursor-pointer rounded-lg px-3 text-sm text-zinc-500 hover:text-zinc-300"
              >
                Limpar
              </button>
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            <span className="flex items-center justify-between">
              Número de vizinhos (k)
              <span className="font-display text-2xl font-bold tracking-tight text-primary-ink-400">{k}</span>
            </span>
            <input
              type="range"
              min={1}
              max={9}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="w-full accent-primary-400"
            />
          </label>
        </div>

        <div className="flex flex-col gap-4">
          {result ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Stat
                  label="Dígito reconhecido"
                  value={String(result.digit)}
                  tone="text-primary-ink-400"
                />
                <Stat
                  label="Pixels diferentes do vizinho mais próximo"
                  value={String(result.neighbors[0].distance)}
                  tone="text-step-ink-400"
                />
              </div>

              <div className="flex flex-col gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
                  {k === 1 ? "Voto do vizinho mais próximo" : `Votação entre os ${k} vizinhos`}
                </div>
                {result.votes.map((v, d) =>
                  v > 0 ? (
                    <div key={d} className="flex items-center gap-3 text-sm">
                      <span className="w-4 font-mono text-zinc-300">{d}</span>
                      <div className="h-3 flex-1 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className={`h-full transition-all ${d === result.digit ? "bg-primary-500" : "bg-zinc-500"}`}
                          style={{ width: `${(v / maxVotes) * 100}%` }}
                        />
                      </div>
                      <span className="w-6 text-right font-mono text-zinc-400">{v}</span>
                    </div>
                  ) : null,
                )}
              </div>

              <div className="flex flex-col gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
                  Vizinhos mais próximos
                </div>
                <ol className="flex flex-wrap gap-3">
                  {result.neighbors.map((v, i) => (
                    <li
                      key={i}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 p-2"
                    >
                      <MiniGrid pixels={v.example.pixels} />
                      <span className="font-mono text-xs text-zinc-300">
                        {v.example.digit}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-500">
                        dist. {v.distance}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          ) : (
            <p className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 text-sm text-zinc-500">
              Desenhe algo na grade para reconhecer o dígito.
            </p>
          )}
        </div>
      </section>

      <p className="text-xs text-zinc-500">
        O treino tem 30 imagens: o modelo de cada dígito e duas versões com 3
        pixels trocados. A distância entre duas imagens é o número de pixels em
        que elas diferem. É uma demonstração simples: um OCR real usa imagens
        maiores e muito mais exemplos.
      </p>
    </LessonPage>
  );
};
