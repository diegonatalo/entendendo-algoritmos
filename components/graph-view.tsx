import { useId } from "react";
import { ScrollableChart } from "@/components/ui";

type Point = { x: number; y: number };

/** `path` destaca a aresta no caminho final; `current` é a aresta analisada no passo. */
export type EdgeTone = "idle" | "path" | "current";

export type GraphEdge = {
  from: string;
  to: string;
  label?: string | number;
  tone?: EdgeTone;
  /** Cor do rótulo; o padrão segue o tom da aresta. */
  labelClassName?: string;
};

export type GraphNode = {
  name: string;
  /** Classes do círculo (preenchimento e borda). */
  className: string;
  textClassName: string;
  /** Segunda linha dentro do nó, como o custo atual. */
  value?: { text: string; className: string };
};

type GraphViewProps = {
  label: string;
  width: number;
  height: number;
  radius: number;
  positions: Record<string, Point>;
  nodes: GraphNode[];
  edges: GraphEdge[];
  className?: string;
  nodeFontSize?: number;
  edgeFontSize?: number;
  /** Onde o rótulo fica ao longo da aresta (0 = origem, 1 = destino). */
  labelAt?: number;
};

export const EDGE_STROKE: Record<EdgeTone, string> = {
  idle: "stroke-zinc-500",
  path: "stroke-primary-line-400",
  current: "stroke-step-line-400",
};

const ARROW: Record<EdgeTone, string> = {
  idle: "fill-zinc-500",
  path: "fill-primary-ink-400",
  current: "fill-step-ink-400",
};

const LABEL: Record<EdgeTone, string> = {
  idle: "fill-zinc-400",
  path: "fill-primary-ink-300",
  current: "fill-step-ink-300",
};

const TONES = Object.keys(EDGE_STROKE) as EdgeTone[];

const TONE_TEXT: Record<EdgeTone, string> = {
  idle: "",
  path: ", no caminho",
  current: ", em análise neste passo",
};

/** A aresta em texto, para a alternativa ao desenho: "inicio → a, peso 6, no caminho". */
export const edgeText = ({ from, to, label, tone = "idle" }: GraphEdge) =>
  `${from} → ${to}${label !== undefined ? `, peso ${label}` : ""}${TONE_TEXT[tone]}`;

/**
 * Grafo dirigido em SVG: nós em círculo e arestas com seta, peso e destaque. Abaixo do desenho,
 * "Ver o grafo em texto" lista os nós e as arestas com os pesos, gerados dos mesmos dados:
 * quem usa leitor de tela acompanha a aula sem depender da forma do grafo.
 */
export const GraphView = ({
  label,
  width,
  height,
  radius,
  positions,
  nodes,
  edges,
  className = "mx-auto w-full max-w-xl",
  nodeFontSize = 11,
  edgeFontSize = 13,
  labelAt = 0.5,
}: GraphViewProps) => {
  const id = useId();
  const arrowId = (tone: EdgeTone) => `${id}-${tone}`;

  return (
    <div className="flex flex-col gap-2">
      <ScrollableChart label={label} minWidthValue={width}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={className}
          role="img"
          aria-label={label}
        >
          <defs>
            {TONES.map((tone) => (
              <marker
                key={tone}
                id={arrowId(tone)}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M0,0 L10,5 L0,10 z" className={ARROW[tone]} />
              </marker>
            ))}
          </defs>

          {edges.map(({ from, to, label: weight, tone = "idle", labelClassName }) => {
            const a = positions[from];
            const b = positions[to];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy);
            // arestas em sentidos opostos ficam lado a lado
            const opposite = edges.some((e) => e.from === to && e.to === from);
            const ox = opposite ? (dy / d) * 8 : 0;
            const oy = opposite ? (-dx / d) * 8 : 0;
            const side = opposite ? 22 : 14;
            const highlighted = tone !== "idle";
            return (
              <g key={`${from}-${to}`}>
                <line
                  x1={a.x + (dx / d) * radius + ox}
                  y1={a.y + (dy / d) * radius + oy}
                  x2={b.x - (dx / d) * (radius + 2) + ox}
                  y2={b.y - (dy / d) * (radius + 2) + oy}
                  strokeWidth={highlighted ? 3 : 1.5}
                  className={EDGE_STROKE[tone]}
                  markerEnd={`url(#${arrowId(tone)})`}
                />
                {weight !== undefined && (
                  <text
                    x={a.x + dx * labelAt + (dy / d) * side}
                    y={a.y + dy * labelAt - (dx / d) * side}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={edgeFontSize}
                    className={`font-mono font-semibold ${labelClassName ?? LABEL[tone]}`}
                  >
                    {weight}
                  </text>
                )}
              </g>
            );
          })}

          {nodes.map(({ name, className: circle, textClassName, value }) => {
            const { x, y } = positions[name];
            return (
              <g key={name}>
                <circle
                  cx={x}
                  cy={y}
                  r={radius}
                  strokeWidth={2}
                  className={`transition-colors ${circle}`}
                />
                <text
                  x={x}
                  y={value ? y - 5 : y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={nodeFontSize}
                  className={`font-mono ${textClassName}`}
                >
                  {name}
                </text>
                {value && (
                  <text
                    x={x}
                    y={y + 9}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={10}
                    className={`font-mono font-semibold ${value.className}`}
                  >
                    {value.text}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </ScrollableChart>
      <GraphText label={label} nodes={nodes} edges={edges} />
    </div>
  );
};

/** Caixa "Ver o grafo em texto": a alternativa em texto de um grafo, num `<details>` para não pesar na tela. */
export const GraphDetails = ({ children }: { children: React.ReactNode }) => (
  <details className="rounded-xl border border-zinc-800 px-4 py-2 text-sm text-zinc-300">
    <summary className="min-h-8 cursor-pointer py-1 text-zinc-400 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
      Ver o grafo em texto
    </summary>
    <div className="flex flex-col gap-2 pb-2 pt-1">{children}</div>
  </details>
);

/** Os nós e as arestas (com peso e destaque) do grafo, em texto. */
export const GraphText = ({
  label,
  nodes,
  edges,
}: {
  label: string;
  nodes: Pick<GraphNode, "name" | "value">[];
  edges: GraphEdge[];
}) => (
  <GraphDetails>
    <p>
      {label}: {nodes.length} nós e {edges.length} arestas.
    </p>
    <p>
      Nós: {nodes.map(({ name, value }) => (value ? `${name} (${value.text})` : name)).join(", ")}.
    </p>
    <ul className="flex list-disc flex-col gap-0.5 pl-5">
      {edges.map((edge) => (
        <li key={`${edge.from}-${edge.to}`}>{edgeText(edge)}</li>
      ))}
    </ul>
  </GraphDetails>
);
