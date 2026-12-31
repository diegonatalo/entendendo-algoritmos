"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { knn } from "@/lib/knn";
import { Category, KnnPoint } from "@/types/knn";
import { formatCount, formatDecimal } from "@/lib/format";
import { useState } from "react";
import { useAnnounceChange } from "@/components/announcer";
import { KnnControls, KnnPlot, plotX, plotY } from "@/components/knn-plot";

// x = tamanho, y = vermelhidão (0 a 100)
const POINTS: KnnPoint[] = [
  ...(
    [
      [20, 70], [25, 55], [30, 65], [35, 50], [28, 80], [40, 62],
      [33, 40], [45, 55], [22, 45], [38, 75], [50, 48], [42, 35],
    ] as const
  ).map(([x, y]): KnnPoint => ({ x, y, category: "laranja" })),
  ...(
    [
      [60, 30], [70, 45], [75, 25], [65, 55], [80, 40], [85, 60],
      [72, 70], [58, 42], [90, 35], [68, 20], [55, 60], [78, 52],
    ] as const
  ).map(([x, y]): KnnPoint => ({ x, y, category: "toranja" })),
];

const COLOR: Record<Category, { fill: string; stroke: string; text: string; bar: string }> = {
  laranja: {
    fill: "fill-step-500",
    stroke: "stroke-step-line-400",
    text: "text-step-ink-400",
    bar: "bg-step-500",
  },
  toranja: {
    fill: "fill-alert-500",
    stroke: "stroke-alert-line-400",
    text: "text-alert-ink-400",
    bar: "bg-alert-500",
  },
};

const NAME: Record<Category, string> = { laranja: "Laranja", toranja: "Toranja" };

type FruitMarkProps = {
  category: Category;
  x: number;
  y: number;
  r: number;
  /** Fruta em destaque (nova ou vizinha): contorno claro no lugar do contorno da cor. */
  highlighted?: boolean;
  /** Esmaece só o preenchimento; o contorno continua visível. */
  dimmed?: boolean;
  strokeWidth: number;
};

/** Uma fruta no gráfico: laranja é círculo e toranja é losango, para a classe não depender da cor. */
const FruitMark = ({ category, x, y, r, highlighted, dimmed, strokeWidth }: FruitMarkProps) => {
  const shared = {
    className: `${COLOR[category].fill} ${highlighted ? "stroke-zinc-100" : COLOR[category].stroke}`,
    fillOpacity: dimmed ? 0.45 : 1,
    strokeWidth,
    "data-category": category,
  };
  if (category === "laranja") return <circle cx={x} cy={y} r={r} {...shared} />;
  const half = r * 1.25; // o losango precisa ser maior para parecer do tamanho do círculo
  return <path d={`M${x} ${y - half} l${half} ${half} l${-half} ${half} l${-half} ${-half} z`} {...shared} />;
};

export const Knn = ({ explanation }: LessonProps) => {
  const [created, setCreated] = useState<{ x: number; y: number } | null>(null);
  const [k, setK] = useState(3);

  const result = created ? knn(POINTS, created, k) : null;
  useAnnounceChange(
    created && result
      ? `Fruta em (tamanho ${created.x}, vermelhidão ${created.y}): ${NAME[result.category].toLowerCase()}, com ${result.votes[result.category]} de ${formatCount(k, "voto", "votos")}.`
      : "Sem fruta nova no gráfico.",
  );

  return (
    <LessonPage>
      <LessonHeader title="K-vizinhos mais próximos" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Para classificar um item novo, o KNN olha os k itens mais parecidos e
          escolhe a categoria que mais aparece entre eles. Aqui, frutas são
          pontos em um plano: tamanho e vermelhidão. Clique no gráfico para
          colocar uma fruta nova.
        </p>
      </LessonHeader>

      <section className="fade-up flex flex-col gap-6">
        <KnnControls
          k={k}
          onKChange={setK}
          randomLabel="Sortear ponto"
          onRandom={() =>
            setCreated({
              x: Math.round(Math.random() * 100),
              y: Math.round(Math.random() * 100),
            })
          }
          onClear={created ? () => setCreated(null) : undefined}
          picker={{ point: created, onPick: setCreated, xLabel: "Tamanho", yLabel: "Vermelhidão" }}
        />

        <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
          {(Object.keys(NAME) as Category[]).map((c) => (
            <span key={c} className="flex items-center gap-1.5">
              <svg viewBox="0 0 6 6" className="h-3.5 w-3.5" aria-hidden>
                <FruitMark category={c} x={3} y={3} r={2} strokeWidth={0.6} />
              </svg>
              {NAME[c]}
            </span>
          ))}
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full ring-2 ring-zinc-100" /> Fruta
            nova
          </span>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
          <KnnPlot
            label="Gráfico de frutas por tamanho e vermelhidão. Clique, ou use os campos acima, para colocar uma fruta nova."
            minWidth={340}
            xLabel="tamanho"
            yLabel="vermelhidão"
            created={created}
            neighbors={result?.neighbors.map((n) => n.point) ?? []}
            onPick={setCreated}
          >
            {POINTS.map((p, i) => {
              const neighbor = result?.neighbors.some(
                (v) => v.point === p,
              );
              return (
                <FruitMark
                  key={i}
                  category={p.category}
                  x={plotX(p.x)}
                  y={plotY(p.y)}
                  r={neighbor ? 2.6 : 1.8}
                  highlighted={neighbor}
                  dimmed={Boolean(result && !neighbor)}
                  strokeWidth={neighbor ? 0.8 : 0.5}
                />
              );
            })}

            {created && result && (
              <FruitMark
                category={result.category}
                x={plotX(created.x)}
                y={plotY(created.y)}
                r={3.8}
                highlighted
                strokeWidth={1.2}
              />
            )}
          </KnnPlot>
        </div>

        {result && created ? (
          <div className="flex flex-col gap-5 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-sm text-zinc-400">
                Fruta em (tamanho {created.x}, vermelhidão {created.y}) é classificada
                como
              </span>
              <span
                className={`text-xl font-semibold ${COLOR[result.category].text}`}
              >
                {NAME[result.category]}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
                {k === 1 ? "Voto do vizinho mais próximo" : `Votação entre os ${k} vizinhos`}
              </div>
              {(Object.keys(NAME) as Category[]).map((c) => (
                <div key={c} className="flex items-center gap-3 text-sm">
                  <span className="w-16 text-zinc-300">{NAME[c]}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full ${COLOR[c].bar} transition-all`}
                      style={{ width: `${(result.votes[c] / k) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 text-right font-mono text-zinc-400">
                    {result.votes[c]}
                  </span>
                </div>
              ))}
              {result.votes.laranja === result.votes.toranja && (
                <p className="text-xs text-zinc-500">
                  Empate: vale a categoria do vizinho mais próximo. Use um k
                  ímpar para evitar isso.
                </p>
              )}
            </div>

            <ol className="flex flex-col gap-1 text-sm">
              {result.neighbors.map(({ point, distance: d }, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 rounded-lg bg-zinc-900 px-3 py-1.5"
                >
                  <span className="w-5 font-mono text-xs text-zinc-500">
                    {i + 1}.
                  </span>
                  <span className={`w-16 ${COLOR[point.category].text}`}>
                    {NAME[point.category]}
                  </span>
                  <span className="font-mono text-xs text-zinc-500">
                    ({point.x}, {point.y})
                  </span>
                  <span className="ml-auto font-mono text-xs text-zinc-300">
                    distância {formatDecimal(d, 1)}
                  </span>
                </li>
              ))}
            </ol>
            <p className="text-xs text-zinc-500">
              Distância = √((x₂ − x₁)² + (y₂ − y₁)²). O círculo tracejado
              alcança o k-ésimo vizinho.
            </p>
          </div>
        ) : (
          <p className="text-sm text-zinc-500">
            Clique no gráfico ou use o botão Sortear ponto para classificar uma fruta.
          </p>
        )}
      </section>
    </LessonPage>
  );
};
