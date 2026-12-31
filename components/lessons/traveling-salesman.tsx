"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { cn } from "@/lib/cn";
import { formatDecimal } from "@/lib/format";
import { bruteForceRoute, nearestNeighborRoute } from "@/lib/salesman";
import { City, Route } from "@/types/salesman";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAnnounceChange } from "@/components/announcer";
import { Stat } from "@/components/ui";

const CITIES: City[] = [
  { name: "A", x: 30, y: 42 },
  { name: "B", x: 54, y: 89 },
  { name: "C", x: 73, y: 91 },
  { name: "D", x: 59, y: 11 },
  { name: "E", x: 55, y: 47 },
  { name: "F", x: 49, y: 66 },
  { name: "G", x: 8, y: 87 },
  { name: "H", x: 24, y: 82 },
  { name: "I", x: 62, y: 77 },
];

function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

const MapView = ({
  cities,
  route,
  lineClass,
  title,
}: {
  cities: City[];
  route: Route;
  lineClass: string;
  title: string;
}) => {
  const points = route.order.map((i) => cities[i]);
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">{title}</h2>
        <span className="font-mono text-sm text-zinc-300">
          {formatDecimal(route.totalLength, 1)}
        </span>
      </div>
      <svg viewBox="-8 -8 116 116" className="w-full" role="img" aria-label={title}>
        <rect
          x={-8}
          y={-8}
          width={116}
          height={116}
          rx={3}
          className="fill-zinc-950"
        />
        <polygon
          points={points.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          className={lineClass}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        {cities.map((c, i) => (
          <g key={c.name}>
            <circle
              cx={c.x}
              cy={c.y}
              r={4.2}
              className={cn(lineClass, i === 0 ? "fill-chalk" : "fill-zinc-800")}
              strokeWidth={0.8}
            />
            <text
              x={c.x}
              y={c.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={4.5}
              className={`font-mono font-semibold ${i === 0 ? "fill-ink" : "fill-zinc-100"}`}
            >
              {c.name}
            </text>
          </g>
        ))}
      </svg>
      <p className="font-mono text-xs text-zinc-500">
        {route.order.map((i) => cities[i].name).join(" → ")} → {cities[0].name}
      </p>
    </div>
  );
};

export const TravelingSalesman = ({ explanation }: LessonProps) => {
  const [n, setN] = useState(7);

  const { cities, greedyResult, optimal } = useMemo(() => {
    const cities = CITIES.slice(0, n);
    return {
      cities,
      greedyResult: nearestNeighborRoute(cities),
      optimal: bruteForceRoute(cities),
    };
  }, [n]);

  const excess = (greedyResult.totalLength / optimal.totalLength - 1) * 100;
  const excessText = excess < 0.05 ? "0%" : `${formatDecimal(excess, 1)}%`;
  useAnnounceChange(
    `Com ${n} cidades: a força bruta testa ${optimal.permutations.toLocaleString("pt-BR")} rotas. ` +
      (excess < 0.05 ? "O guloso acha uma rota tão curta quanto a melhor." : `O guloso acha uma rota ${excessText} mais longa.`),
  );

  return (
    <LessonPage>
      <LessonHeader title="Caixeiro-viajante" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Visitar todas as cidades e voltar ao início pelo caminho mais curto. É
          um problema NP-completo: não se conhece algoritmo rápido que garanta
          a melhor rota. A força bruta testa todas as ordens, cuja quantidade
          cresce como o fatorial. A alternativa é uma aproximação gulosa.
        </p>
      </LessonHeader>

      <section className="fade-up flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
        <label className="flex items-center justify-between text-sm text-zinc-300">
          <span>Número de cidades</span>
          <span className="font-display text-2xl font-bold tracking-tight text-primary-ink-400">{n}</span>
        </label>
        <input
          type="range"
          min={4}
          max={CITIES.length}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className="w-full accent-primary-400"
          aria-label="Número de cidades"
        />
      </section>

      <section className="fade-up flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat
            label="Rotas testadas (força bruta)"
            value={optimal.permutations.toLocaleString("pt-BR")}
            tone="text-step-ink-400"
          />
          <Stat
            label="Rotas testadas (guloso)"
            value="1"
            tone="text-primary-ink-400"
          />
          <Stat
            label="Guloso é mais longo em"
            value={excessText}
            tone={excess < 0.05 ? "text-primary-ink-400" : "text-alert-ink-400"}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <MapView
            cities={cities}
            route={greedyResult}
            lineClass="stroke-step-line-400"
            title="Vizinho mais próximo (guloso)"
          />
          <MapView
            cities={cities}
            route={optimal}
            lineClass="stroke-primary-line-400"
            title="Melhor rota (força bruta)"
          />
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-400">
          Com {n} cidades há {factorial(n - 1).toLocaleString("pt-BR")} rotas
          para testar ((n − 1)!). Com 10 cidades seriam{" "}
          {factorial(9).toLocaleString("pt-BR")}; com 15, mais de 87 bilhões.
          Por isso, para problemas NP-completos, o livro recomenda aceitar uma
          solução aproximada em vez da exata. O guloso nem sempre acha a melhor
          rota, mas custa quase nada. A cidade A (branca) é o ponto de partida
          e de chegada.
        </div>
      </section>

      <section className="fade-up flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold">Como reconhecer um problema NP-completo</h2>
          <p className="text-sm text-zinc-400">
            Provar que um problema é NP-completo é difícil, mas o livro dá
            pistas práticas para suspeitar. São regras de bolso, não provas.
          </p>
        </div>

        <ol className="grid gap-3 md:grid-cols-2">
          {[
            {
              title: "Rápido com poucos itens, lento com muitos",
              text:
                "Se o seu algoritmo roda bem com 5 itens e fica impraticável com 20, desconfie. Arraste o controle acima de 4 para 9 cidades e veja o número de rotas disparar.",
            },
            {
              title: "Pede \"todas as combinações de X\"",
              text:
                "Se a solução óbvia é testar todas as ordens ou todos os subconjuntos, como a força bruta desta página, o problema pode ser NP-completo.",
            },
            {
              title: "Envolve uma sequência ou um conjunto",
              text:
                "Se a dificuldade está em escolher uma sequência (como a ordem das cidades) ou um conjunto (como as estações de rádio que cobrem todos os estados), suspeite.",
            },
            {
              title: "Um problema conhecido pode ser reescrito como o seu?",
              text:
                "Se o caixeiro-viajante ou a cobertura de conjuntos pode ser reescrito como o seu problema, o seu é pelo menos tão difícil quanto eles. O caminho contrário não prova nada: um problema fácil também pode ser reescrito como o caixeiro-viajante.",
            },
          ].map((hint, i) => (
            <li
              key={hint.title}
              className="flex flex-col gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4"
            >
              <span className="font-mono text-xs text-primary-ink-400">Pista {i + 1}</span>
              <h3 className="text-sm font-semibold text-zinc-100">{hint.title}</h3>
              <p className="text-sm text-zinc-400">{hint.text}</p>
            </li>
          ))}
        </ol>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-400">
          <span className="text-zinc-200">E agora?</span> Para um problema
          NP-completo não se conhece um algoritmo rápido que garanta a melhor
          solução. A saída recomendada é usar uma aproximação: o vizinho mais
          próximo aqui e a escolha gulosa das estações na página do{" "}
          <Link
            href="/app/algoritmo-guloso"
            className="text-primary-ink-400 underline underline-offset-2 hover:no-underline"
          >
            algoritmo guloso
          </Link>
          . Elas são rápidas e chegam perto, mas nem sempre acham o melhor
          resultado.
        </div>
      </section>
    </LessonPage>
  );
};
