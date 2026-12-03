"use client";

import { useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/cn";

type Props = { titles: string[] };

/**
 * Faixa com os títulos dos capítulos, rolando sozinha. Para com o mouse em cima, com o foco do
 * teclado no botão, enquanto o dedo segura a faixa e no botão de pausar (toque ou teclado).
 * Com movimento reduzido, fica parada e sem botão.
 */
export const Marquee = ({ titles }: Props) => {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const moving = !reducedMotion && !paused;

  return (
    <div className="group relative border-b border-zinc-800">
      <div
        aria-hidden
        className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
      >
        <div
          data-testid="marquee-track"
          data-moving={moving}
          className={cn(
            "flex w-max gap-10 py-5",
            !reducedMotion && "animate-marquee",
            !moving && "[animation-play-state:paused]",
            "group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] group-active:[animation-play-state:paused]",
          )}
        >
          {[...titles, ...titles].map((title, i) => (
            <span key={i} className="inline-flex items-center gap-10 whitespace-nowrap font-mono text-sm text-zinc-500">
              {title}
              <span className="h-1.5 w-1.5 rounded-sm bg-emerald-400" />
            </span>
          ))}
        </div>
      </div>
      {!reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Continuar a faixa de capítulos" : "Pausar a faixa de capítulos"}
          className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-500 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            {paused ? (
              <path d="M7 4.5v15l12-7.5z" />
            ) : (
              <>
                <rect x="5" y="4" width="5" height="16" rx="1.5" />
                <rect x="14" y="4" width="5" height="16" rx="1.5" />
              </>
            )}
          </svg>
        </button>
      )}
    </div>
  );
};
