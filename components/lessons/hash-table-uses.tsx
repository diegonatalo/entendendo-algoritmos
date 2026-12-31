"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import {
  HIT_COST_MS,
  MISS_COST_MS,
  queryCache,
  vote,
} from "@/lib/hash-uses";
import { formatCount } from "@/lib/format";
import { useState } from "react";
import { useAnnounce } from "@/components/announcer";
import { ScrollArea, Stat, primaryButton, inputClass } from "@/components/ui";

const secondaryButton =
  "cursor-pointer rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100";

const EXAMPLE_NAMES = [
  "ana", "bruno", "carla", "diego", "elisa", "fabio", "gabi", "hugo", "iris", "joao",
];

const PAGES = ["/inicio", "/produtos", "/sobre", "/contato"];

type VoteEntry = { name: string; isAccepted: boolean; listComparisons: number };
type CacheEntry = { url: string; hit: boolean; costMs: number };

export const HashTableUses = ({ explanation }: LessonProps) => {
  const [voters, setVoters] = useState<string[]>([]);
  const [votes, setVotes] = useState<VoteEntry[]>([]);
  const [cache, setCache] = useState<string[]>([]);
  const [accesses, setAccesses] = useState<CacheEntry[]>([]);
  const announce = useAnnounce();

  function registerVote(name: string, base: string[]) {
    const r = vote(base, name);
    setVotes((v) => [
      { name: name.trim().toLowerCase(), isAccepted: r.isAccepted, listComparisons: r.listComparisons },
      ...v,
    ]);
    return r;
  }

  function access(url: string) {
    const r = queryCache(cache, url);
    setCache(r.cache);
    setAccesses((a) => [{ url, hit: r.hit, costMs: r.costMs }, ...a]);
    announce(
      r.hit
        ? `${url}: estava no cache, ${r.costMs} ms.`
        : `${url}: não estava no cache, buscou no servidor em ${r.costMs} ms e guardou.`,
    );
  }

  const listTotal = votes.reduce((s, v) => s + v.listComparisons, 0);
  const rejectedItems = votes.filter((v) => !v.isAccepted).length;

  const hits = accesses.filter((a) => a.hit).length;
  const timeWithCache = accesses.reduce((s, a) => s + a.costMs, 0);
  const timeWithoutCache = accesses.length * MISS_COST_MS;

  return (
    <LessonPage gap="gap-14">
      <LessonHeader title="Usos da tabela hash" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Além de guardar pares chave → valor, a tabela hash resolve, em tempo
          O(1), dois problemas práticos que o livro destaca: saber se algo já
          foi visto (duplicatas) e guardar respostas para não repetir um
          trabalho caro (cache).
        </p>
      </LessonHeader>

      <section className="fade-up flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold">1. Detectar duplicatas: a votação</h2>
          <p className="text-sm text-zinc-400">
            Cada pessoa só pode votar uma vez. Antes de aceitar um voto, o
            sistema precisa saber se o nome já votou. Em uma lista, é preciso
            comparar com cada nome; em uma tabela hash, é uma única consulta.
          </p>
        </div>

        <form
          className="flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            const name = e.currentTarget.userName.value.trim();
            if (!name) return;
            const r = registerVote(name, voters);
            setVoters(r.voters);
            announce(
              r.isAccepted
                ? `Voto de ${name} aceito. ${formatCount(r.voters.length, "voto aceito", "votos aceitos")}.`
                : `${name} já votou: voto barrado.`,
            );
            e.currentTarget.reset();
          }}
        >
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            Nome do eleitor
            <input className={inputClass} name="userName" placeholder="Ex.: ana" />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={`${primaryButton} flex-1`}>
              Votar
            </button>
            <button
              type="button"
              className={secondaryButton}
              onClick={() => {
                let current = voters;
                for (const name of [...EXAMPLE_NAMES, "ana", "carla", "joao"]) {
                  current = registerVote(name, current).voters;
                }
                setVoters(current);
                announce(`Votos de exemplo carregados: ${current.length} votos aceitos.`);
              }}
            >
              Carregar votos de exemplo
            </button>
            <button
              type="button"
              className="min-h-11 cursor-pointer rounded-full px-4 text-sm text-zinc-400 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-focus"
              onClick={() => {
                setVoters([]);
                setVotes([]);
                announce("Votos apagados.");
              }}
            >
              Limpar
            </button>
          </div>
        </form>

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Votos aceitos" value={String(voters.length)} tone="text-primary-ink-400" />
          <Stat label="Duplicatas barradas" value={String(rejectedItems)} tone="text-danger-ink-400" />
          <Stat
            label="Comparações: lista × hash"
            value={`${listTotal} × ${votes.length}`}
            tone="text-step-ink-400"
          />
        </div>

        {votes.length > 0 && (
          <ScrollArea label="Votos registrados" className="max-h-72 overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900/40 p-3 text-sm">
            <ol className="flex flex-col gap-1">
              {votes.map((v, i) => (
                <li
                  key={votes.length - i}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-zinc-900 px-3 py-1.5"
                >
                  <span className="min-w-16 wrap-break-word font-mono text-zinc-200">{v.name}</span>
                  <span className={v.isAccepted ? "text-primary-ink-400" : "text-danger-ink-400"}>
                    {v.isAccepted ? "voto aceito" : "já votou: barrado"}
                  </span>
                  <span className="ml-auto font-mono text-xs text-zinc-500">
                    lista: {v.listComparisons}{" "}
                    {v.listComparisons === 1 ? "comparação" : "comparações"} · hash: 1 consulta
                  </span>
                </li>
              ))}
            </ol>
          </ScrollArea>
        )}
      </section>

      <section className="fade-up flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold">2. Guardar respostas: o cache</h2>
          <p className="text-sm text-zinc-400">
            Gerar uma página no servidor é caro. O cache é uma tabela hash cuja
            chave é o endereço da página e cujo valor é a página pronta: se já
            está lá, devolve na hora; senão, gera, guarda e devolve. Neste
            exemplo, buscar no servidor custa {MISS_COST_MS} ms e usar o cache
            custa {HIT_COST_MS} ms.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
          <div className="text-sm text-zinc-300">Acessar uma página</div>
          <div className="flex flex-wrap gap-2">
            {PAGES.map((p) => (
              <button key={p} className={secondaryButton} onClick={() => access(p)}>
                {p}
              </button>
            ))}
            <button
              className="min-h-11 cursor-pointer rounded-full px-4 text-sm text-zinc-400 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-focus"
              onClick={() => {
                setCache([]);
                setAccesses([]);
                announce("Cache limpo.");
              }}
            >
              Limpar
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat
            label="Acertos no cache"
            value={`${hits} de ${accesses.length}`}
            tone="text-primary-ink-400"
          />
          <Stat label="Tempo com cache" value={`${timeWithCache} ms`} tone="text-primary-ink-400" />
          <Stat label="Tempo sem cache" value={`${timeWithoutCache} ms`} tone="text-step-ink-400" />
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
          <div className="font-mono text-xs uppercase tracking-[0.08em] text-zinc-500">
            Guardado no cache
          </div>
          <div className="flex min-h-9 flex-wrap gap-1.5">
            {cache.length === 0 ? (
              <span className="text-xs text-zinc-500">vazio</span>
            ) : (
              cache.map((url) => (
                <span key={url} className="rounded-lg bg-zinc-800 px-2.5 py-1.5 font-mono text-xs text-zinc-300">
                  {url}
                </span>
              ))
            )}
          </div>
        </div>

        {accesses.length > 0 && (
          <ScrollArea label="Acessos às páginas" className="max-h-72 overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900/40 p-3 text-sm">
            <ol className="flex flex-col gap-1">
              {accesses.map((a, i) => (
                <li
                  key={accesses.length - i}
                  className="flex items-center gap-3 rounded-lg bg-zinc-900 px-3 py-1.5"
                >
                  <span className="w-24 font-mono text-zinc-200">{a.url}</span>
                  <span className={a.hit ? "text-primary-ink-400" : "text-step-ink-400"}>
                    {a.hit ? "acerto: veio do cache" : "falha: buscou no servidor e guardou"}
                  </span>
                  <span className="ml-auto font-mono text-xs text-zinc-500">{a.costMs} ms</span>
                </li>
              ))}
            </ol>
          </ScrollArea>
        )}
      </section>
    </LessonPage>
  );
};
