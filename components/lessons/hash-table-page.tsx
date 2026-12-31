"use client";

import { LessonHeader, LessonPage, type LessonProps } from "@/components/lesson-layout";
import { Stat, inputClass, primaryButton } from "@/components/ui";
import {
  search,
  createTable,
  loadFactor,
  hashFunction,
  insert,
  resize,
} from "@/lib/hash-table";
import { HashTable } from "@/types/hash";
import { formatDecimal } from "@/lib/format";
import { useState } from "react";
import { useAnnounce } from "@/components/announcer";

const INITIAL_SIZE = 8;
const MAX_SIZE = 64;

const secondaryButton =
  "cursor-pointer rounded-xl border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100 aria-disabled:cursor-not-allowed aria-disabled:opacity-40";

const EXAMPLE: [string, string][] = [
  ["maca", "R$ 0,67"],
  ["leite", "R$ 1,49"],
  ["pao", "R$ 0,25"],
  ["ovo", "R$ 0,50"],
  ["arroz", "R$ 3,20"],
  ["cafe", "R$ 4,80"],
  ["sal", "R$ 0,99"],
  ["oleo", "R$ 2,10"],
];

type Highlight = {
  index: number;
  tone: "ok" | "collision" | "failure";
  key: string;
  message: string;
};

export const HashTablePage = ({ explanation }: LessonProps) => {
  const [table, setTable] = useState<HashTable>(() =>
    createTable(INITIAL_SIZE),
  );
  const [highlight, setHighlight] = useState<Highlight | null>(null);
  const announce = useAnnounce();

  const total = table.flat().length;
  const load = loadFactor(table);

  function explainHash(key: string) {
    const { sum, index } = hashFunction(key, table.length);
    return `hash("${key}") = ${sum} % ${table.length} = ${index}`;
  }

  // o resultado aparece sem trocar de tela: vai também para a região de anúncios
  function showHighlight(next: Highlight) {
    setHighlight(next);
    announce(`Balde ${next.index}: ${next.message}`);
  }

  function handleInsert(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const key = form.key.value.trim();
    const value = form.value.value.trim();
    if (!key) return;

    const r = insert(table, key, value);
    setTable(r.table);
    showHighlight({
      index: r.index,
      tone: r.collision ? "collision" : "ok",
      key,
      message: `${explainHash(key)}. ${
        r.updated
          ? "A chave já existia: valor atualizado."
          : r.collision
            ? "Colisão! O balde já tinha itens, então a chave entra na lista."
            : "Balde vazio: chave guardada."
      }`,
    });
    form.reset();
  }

  function handleLookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const key = e.currentTarget.busca.value.trim();
    if (!key) return;

    const r = search(table, key);
    const didFind = r.value !== undefined;
    showHighlight({
      index: r.index,
      tone: didFind ? "ok" : "failure",
      key,
      message: `${explainHash(key)}. ${
        didFind
          ? `Encontrado após ${r.comparisons} ${r.comparisons === 1 ? "comparação" : "comparações"}: ${r.value || "sem valor"}.`
          : r.comparisons === 0
            ? "Balde vazio: a chave não está na tabela."
            : `Percorreu ${r.comparisons} ${r.comparisons === 1 ? "item" : "itens"} do balde e não achou a chave.`
      }`,
    });
  }

  function loadExample() {
    let next = createTable(INITIAL_SIZE);
    for (const [key, value] of EXAMPLE) {
      next = insert(next, key, value).table;
    }
    setTable(next);
    setHighlight(null);
    announce(`Exemplo carregado: ${next.flat().length} itens em ${next.length} baldes.`);
  }

  return (
    <LessonPage>
      <LessonHeader title="Tabelas hash" explanation={explanation}>
        <p className="max-w-3xl text-lg text-zinc-400">
          Uma função hash transforma a chave em um número, que indica o balde
          onde o valor fica guardado. Busca, inserção e remoção levam O(1) no
          caso médio. Quando duas chaves caem no mesmo balde, há uma colisão e
          os itens formam uma lista.
        </p>
        <p className="font-mono text-sm text-zinc-500">
          hash(chave) = soma dos códigos dos caracteres % tamanho da tabela
        </p>
      </LessonHeader>

      <div className="fade-up grid gap-4 md:grid-cols-2">
        <form
          className="flex flex-col gap-3 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
          onSubmit={handleInsert}
        >
          <h2 className="text-sm font-medium text-zinc-300">Inserir</h2>
          <div className="grid grid-cols-2 gap-3">
            <input
              className={inputClass}
              name="key"
              aria-label="Chave"
              placeholder="Chave (ex.: maca)"
              required
            />
            <input
              className={inputClass}
              name="value"
              aria-label="Valor"
              placeholder="Valor (ex.: R$ 0,67)"
            />
          </div>
          <button className={primaryButton} type="submit">
            Inserir
          </button>
        </form>

        <form
          className="flex flex-col gap-3 rounded-3xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
          onSubmit={handleLookup}
        >
          <h2 className="text-sm font-medium text-zinc-300">Buscar</h2>
          <input
            className={inputClass}
            name="busca"
            aria-label="Chave a buscar"
            placeholder="Chave a buscar"
            required
          />
          <button className={primaryButton} type="submit">
            Buscar
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-3">
        <button className={secondaryButton} onClick={loadExample}>
          Carregar exemplo
        </button>
        <button
          className={secondaryButton}
          onClick={() => {
            if (table.length >= MAX_SIZE) return;
            setTable(resize(table, table.length * 2));
            setHighlight(null);
            announce(`Tabela com ${table.length * 2} baldes.`);
          }}
          aria-disabled={table.length >= MAX_SIZE || undefined}
        >
          Dobrar tamanho da tabela
        </button>
        <button
          className={secondaryButton}
          onClick={() => {
            setTable(createTable(INITIAL_SIZE));
            setHighlight(null);
            announce("Tabela limpa.");
          }}
        >
          Limpar
        </button>
      </div>

      <section className="fade-up flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Itens" value={String(total)} tone="text-zinc-100" />
          <Stat
            label="Baldes"
            value={String(table.length)}
            tone="text-zinc-100"
          />
          <Stat
            label="Fator de carga"
            value={formatDecimal(load, 2)}
            tone={load > 0.75 ? "text-danger-ink-400" : "text-primary-ink-400"}
          />
        </div>
        {load > 0.75 && (
          <p className="text-sm text-danger-ink-400">
            Fator de carga alto: aumentam as colisões. Experimente dobrar o
            tamanho da tabela.
          </p>
        )}

        {highlight && (
          <p
            className={`wrap-break-word rounded-xl border px-4 py-3 text-sm ${
              highlight.tone === "ok"
                ? "border-primary-500/40 bg-primary-500/10 text-primary-ink-200"
                : highlight.tone === "collision"
                  ? "border-step-500/40 bg-step-500/10 text-step-ink-200"
                  : "border-danger-500/40 bg-danger-500/10 text-danger-ink-200"
            }`}
          >
            {highlight.message}
          </p>
        )}

        <ol className="flex flex-col gap-2">
          {table.map((bucket, i) => {
            const active = highlight?.index === i;
            return (
              <li
                key={i}
                className={`flex items-center gap-3 rounded-xl border p-2 transition-colors ${
                  active
                    ? "border-step-500/60 bg-step-500/5"
                    : "border-zinc-800 bg-zinc-900/40"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800 font-mono text-sm text-zinc-400">
                  {i}
                </span>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  {bucket.length === 0 ? (
                    <span className="text-xs text-zinc-500">vazio</span>
                  ) : (
                    bucket.map((input, j) => (
                      <div key={input.key} className="flex min-w-0 items-center gap-2">
                        {j > 0 && <span className="text-zinc-500">→</span>}
                        <span
                          className={`min-w-0 wrap-break-word rounded-lg px-3 py-1.5 font-mono text-xs ${
                            active && input.key === highlight?.key
                              ? "bg-step-500 font-semibold text-step-950"
                              : "bg-zinc-800 text-zinc-300"
                          }`}
                        >
                          {input.key}
                          {input.value && (
                            <span className={active && input.key === highlight?.key ? "ml-2" : "ml-2 text-zinc-400"}>
                              {input.value}
                            </span>
                          )}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </LessonPage>
  );
};
