"use client";

import { useId, useState } from "react";
import { CodeBlock } from "@/components/code-block";
import { cn } from "@/lib/cn";
import type { Block } from "@/lib/explanations";

type Level = "simple" | "technique";

const LEVELS: { id: Level; label: string; description: string }[] = [
  { id: "simple", label: "Simples", description: "A ideia com uma analogia." },
  { id: "technique", label: "Técnica", description: "Como funciona, custo e limites." },
];

const Blocks = ({ blocks }: { blocks: Block[] }) => {
  return (
    <div className="flex flex-col gap-3 text-[15px] leading-relaxed text-zinc-300">
      {blocks.map((b, i) => {
        if (b.type === "title") {
          return (
            <h3 key={i} className="mt-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-emerald-400">
              {b.text}
            </h3>
          );
        }
        if (b.type === "list") {
          return (
            <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5 marker:text-zinc-500">
              {b.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        if (b.type === "highlight") {
          return (
            <p
              key={i}
              className="rounded-xl bg-emerald-400/10 px-4 py-3 text-sm text-zinc-100"
            >
              {b.text}
            </p>
          );
        }
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
};

// Começa recolhida, para a ferramenta da página continuar à vista. Escolher um nível abre
// a explicação; tocar de novo no nível aberto recolhe. Os dois painéis vão sempre no HTML
// (escondidos com `hidden`), para o texto ser lido por buscadores mesmo recolhido.
export const Explanation = ({
  simple,
  technique,
  code,
}: {
  simple: Block[];
  technique: Block[];
  code?: string;
}) => {
  const [level, setLevel] = useState<Level | null>(null);
  const baseId = useId();
  const panelId = (id: Level) => `${baseId}-${id}`;

  const current = LEVELS.find((n) => n.id === level);

  return (
    <div className="mt-2 flex flex-col gap-3">
      <section
        aria-label="Explicação do algoritmo"
        className="flex flex-col gap-3 rounded-3xl border border-zinc-800 bg-zinc-900 p-2.5 sm:p-3"
      >
        <div role="group" aria-label="Nível da explicação" className="flex gap-1 rounded-full border border-zinc-800 bg-zinc-950 p-1">
          {LEVELS.map((n) => {
            const active = level === n.id;
            return (
              <button
                key={n.id}
                type="button"
                aria-expanded={active}
                aria-controls={panelId(n.id)}
                onClick={() => setLevel(active ? null : n.id)}
                className={cn(
                  "flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
                  active ? "bg-emerald-400 text-emerald-950" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50",
                )}
              >
                <span>{n.label}</span>
                <span aria-hidden className={`text-xs transition-transform ${active ? "rotate-90" : ""}`}>
                  ▸
                </span>
              </button>
            );
          })}
        </div>
  
        <p className="px-3 text-xs text-zinc-400">
          {current
            ? `${current.description} Toque em ${current.label} de novo para recolher.`
            : "Explicação do algoritmo: escolha um nível para ler."}
        </p>
  
        {LEVELS.map((n) => (
          <div
            key={n.id}
            id={panelId(n.id)}
            role="region"
            aria-label={`Explicação ${n.label.toLowerCase()}`}
            hidden={level !== n.id}
            className="flex flex-col gap-4 px-3 pb-3 pt-1"
          >
            <Blocks blocks={n.id === "simple" ? simple : technique} />
          </div>
        ))}
      </section>
      {/* logo abaixo da explicação, recolhido, qualquer que seja o nível aberto */}
      {code && <CodeBlock code={code} title="Ver o código" />}
    </div>
  );
};
