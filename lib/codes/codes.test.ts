import { describe, expect, it, vi } from "vitest";
import { CODES } from "@/lib/codes";
import { bellmanFord } from "@/lib/bellman-ford";
import { binarySearch } from "@/lib/binary-search";
import { KEY_LOCATIONS, TARGET, createBoxes, searchKey } from "@/lib/boxes";
import { breadthFirstSearch } from "@/lib/breadth-first-search";
import { greedyCalendar } from "@/lib/calendar";
import { commonSubstring } from "@/lib/common-substring";
import { dijkstra } from "@/lib/dijkstra";
import { euclid, recursiveSum } from "@/lib/euclid";
import { factorial } from "@/lib/factorial";
import { createTable, hashFunction, insert, search } from "@/lib/hash-table";
import { queryCache, vote } from "@/lib/hash-uses";
import { knapsack } from "@/lib/knapsack";
import { knn, knnRegression } from "@/lib/knn";
import { mergeSort } from "@/lib/merge-sort";
import { classify, train } from "@/lib/naive-bayes";
import { TRAINING, digitModel, recognizeDigit } from "@/lib/ocr";
import { quicksort } from "@/lib/quicksort";
import { cosineSimilarity, euclideanDistance, measure, normalize } from "@/lib/recommendation";
import { bruteForceRoute, nearestNeighborRoute, routeLength } from "@/lib/salesman";
import { selectionSort } from "@/lib/selection-sort";
import { greedyCoverage } from "@/lib/set-coverage";
import { insertCost } from "@/lib/structures";
import { topologicalSort } from "@/lib/topological-sort";
import type { Box } from "@/types/boxes";
import type { Category } from "@/types/knn";

// lib/codes é server-only; no Vitest não há o ambiente do servidor do Next.
vi.mock("server-only", () => ({}));

// Os trechos de código mostrados nas páginas são texto. Aqui eles são executados de
// verdade e comparados com as funções reais, para os dois não divergirem.
const load = <T>(code: string, name: string): T =>
  new Function(`${code}\nreturn ${name};`)() as T;

describe("trechos de código", () => {
  it.each(Object.entries(CODES))("%s é JavaScript válido", (_key, code) => {
    expect(() => new Function(code)).not.toThrow();
  });

  it("todos têm conteúdo", () => {
    for (const [key, code] of Object.entries(CODES)) expect(code.trim().length, key).toBeGreaterThan(20);
  });
});

// Um caso por trecho: o tipo obriga quem acrescentar um código a compará-lo com a função real.
const EQUIVALENCE: Record<keyof typeof CODES, () => void> = {
  binarySearch: () => {
    const snippet = load<(list: number[], target: number) => number>(CODES.binarySearch, "buscaBinaria");
    const list = [1, 3, 5, 7, 9, 11, 13];
    for (const target of [0, 1, 7, 13, 14, 4]) {
      expect(snippet(list, target), String(target)).toBe(binarySearch(list, target).index);
    }
  },

  arraysLists: () => {
    type Node = { valor: number; proximo: Node | null };
    const intoArray = load<(array: number[], i: number, value: number) => void>(CODES.arraysLists, "inserirNoArray");
    const intoList = load<(head: Node | null, i: number, value: number) => Node>(CODES.arraysLists, "inserirNaLista");
    const items = [10, 20, 30, 40, 50];
    for (let i = 0; i <= items.length; i++) {
      const expected = [...items.slice(0, i), 99, ...items.slice(i)];

      // conta as gravações no array: os deslocamentos mais a do valor novo
      let writes = 0;
      const array = new Proxy([...items], {
        set: (target, key, value) => {
          writes++;
          return Reflect.set(target, key, value);
        },
      });
      intoArray(array, i, 99);
      expect([...array]).toEqual(expected);
      expect(writes, `posição ${i}`).toBe(insertCost(items.length, i).array.steps);

      const head = items.reduceRight<Node | null>((proximo, valor) => ({ valor, proximo }), null);
      const values: number[] = [];
      for (let node: Node | null = intoList(head, i, 99); node; node = node.proximo) values.push(node.valor);
      expect(values).toEqual(expected);
    }
  },

  selectionSort: () => {
    const snippet = load<(list: number[]) => number[]>(CODES.selectionSort, "ordenacaoSelecao");
    for (const input of [[], [3, 1, 2], [5, 5, 1], [9, 8, 7, 6]]) {
      expect(snippet(input)).toEqual(selectionSort(input).isSorted);
    }
  },

  factorial: () => {
    const snippet = load<(n: number) => number>(CODES.factorial, "fatorial");
    for (const n of [0, 1, 5, 8]) expect(snippet(n)).toBe(factorial(n).result);
  },

  boxes: () => {
    type Caixa = { id: string; itens: string[]; caixas: Caixa[] };
    const snippet = load<(box: Caixa) => Caixa | null>(CODES.boxes, "procurar");
    const translate = (box: Box): Caixa => ({ id: box.id, itens: box.items, caixas: box.boxes.map(translate) });
    expect(TARGET).toBe("chave");
    for (const location of [...KEY_LOCATIONS.map((l) => l.id), null]) {
      const root = createBoxes(location);
      expect(snippet(translate(root))?.id ?? null, String(location)).toBe(searchKey(root).foundAt);
    }
  },

  divideAndConquer: () => {
    const gcd = load<(a: number, b: number) => number>(CODES.divideAndConquer, "mdc");
    const sum = load<(list: number[]) => number>(CODES.divideAndConquer, "soma");
    for (const [a, b] of [[1680, 640], [640, 1680], [7, 13], [12, 12], [2000, 1]]) {
      expect(gcd(a, b), `${a}×${b}`).toBe(euclid(a, b).gcd);
    }
    for (const list of [[], [5], [2, 4, 6], [-1, 3]]) expect(sum(list)).toBe(recursiveSum(list)[0].result);
  },

  quicksort: () => {
    const snippet = load<(list: number[]) => number[]>(CODES.quicksort, "quicksort");
    for (const input of [[], [2, 1], [5, 3, 8, 1, 9, 2, 7], [4, 4, 1]]) {
      expect(snippet(input)).toEqual(quicksort(input).isSorted);
    }
  },

  mergeSort: () => {
    const snippet = load<(list: number[]) => number[]>(CODES.mergeSort, "mesclagem");
    for (const input of [[], [2, 1], [5, 3, 8, 1, 9, 2, 7], [4, 4, 1]]) {
      expect(snippet(input)).toEqual(mergeSort(input).isSorted);
    }
  },

  hashTable: () => {
    type Entry = { chave: string; valor: string };
    const hash = load<(key: string, size: number) => number>(CODES.hashTable, "funcaoHash");
    const add = load<(table: Entry[][], key: string, value: string) => void>(CODES.hashTable, "inserir");
    const find = load<(table: Entry[][], key: string) => string | undefined>(CODES.hashTable, "buscar");
    // "roma" e "amor" caem no mesmo balde; "leite" repete a chave
    const entries = [["roma", "1"], ["amor", "2"], ["leite", "3"], ["leite", "4"]];
    const buckets: Entry[][] = [[], [], [], []];
    let table = createTable(4);
    for (const [key, value] of entries) {
      expect(hash(key, 4)).toBe(hashFunction(key, 4).index);
      add(buckets, key, value);
      table = insert(table, key, value).table;
    }
    expect(buckets).toEqual(table.map((bucket) => bucket.map(({ key, value }) => ({ chave: key, valor: value }))));
    for (const key of ["roma", "amor", "leite", "nada"]) expect(find(buckets, key)).toBe(search(table, key).value);
  },

  hashUses: () => {
    const cast = load<(voted: Set<string>, name: string) => boolean>(CODES.hashUses, "votar");
    const access = load<(cache: Map<string, string>, url: string, fetchPage: (url: string) => string) => string>(
      CODES.hashUses,
      "acessar",
    );
    const voted = new Set<string>();
    let voters: string[] = [];
    for (const name of ["Ana", "bruno", " ana ", "Carla", "BRUNO"]) {
      const real = vote(voters, name);
      voters = real.voters;
      expect(cast(voted, name), name).toBe(real.isAccepted);
    }
    expect([...voted]).toEqual(voters);

    const pages = new Map<string, string>();
    let cache: string[] = [];
    for (const url of ["/inicio", "/sobre", "/inicio"]) {
      const real = queryCache(cache, url);
      cache = real.cache;
      const fetchPage = vi.fn((address: string) => `página ${address}`);
      expect(access(pages, url, fetchPage)).toBe(`página ${url}`);
      expect(fetchPage, url).toHaveBeenCalledTimes(real.hit ? 0 : 1);
    }
    expect([...pages.keys()]).toEqual(cache);
  },

  breadthFirstSearch: () => {
    const snippet = load<(graph: Record<string, string[]>, start: string, target: string) => string[] | null>(
      CODES.breadthFirstSearch,
      "buscaEmLargura",
    );
    const graph = { a: ["b", "c"], b: ["d"], c: ["d", "e"], d: ["f"], e: ["a", "f"], f: [], g: [] };
    for (const target of Object.keys(graph)) {
      expect(snippet(graph, "a", target), target).toEqual(breadthFirstSearch(graph, "a", target).path);
    }
  },

  topologicalSort: () => {
    const snippet = load<(graph: Record<string, string[]>) => string[] | null>(CODES.topologicalSort, "ordenacaoTopologica");
    const graph = { acordar: ["escovar", "banho"], escovar: ["comer"], banho: ["vestir"], comer: [], vestir: ["comer"] };
    expect(snippet(graph)).toEqual(topologicalSort(graph).order);
    const cycle = { a: ["b"], b: ["c"], c: ["b"] };
    expect(topologicalSort(cycle).hasCycle).toBe(true);
    expect(snippet(cycle)).toBeNull();
  },

  dijkstra: () => {
    const snippet = load<
      (graph: Record<string, Record<string, number>>, start: string, end: string) => { custo: number; caminho: string[] } | null
    >(CODES.dijkstra, "dijkstra");
    const graph = { start: { a: 6, b: 2 }, a: { fim: 1 }, b: { a: 3, fim: 5 }, fim: {} };
    const real = dijkstra(graph, "start", "fim");
    expect(snippet(graph, "start", "fim")).toEqual({ custo: real.totalCost, caminho: real.path });
    expect(snippet({ a: {}, b: {} }, "a", "b")).toBeNull();
  },

  bellmanFord: () => {
    type Aresta = { de: string; para: string; peso: number };
    const snippet = load<
      (nodes: string[], edges: Aresta[], start: string) => { custos: Record<string, number>; cicloNegativo: boolean }
    >(CODES.bellmanFord, "bellmanFord");
    const nodes = ["inicio", "a", "b", "fim", "solto"];
    const base = [
      { from: "inicio", to: "a", weight: 2 },
      { from: "inicio", to: "b", weight: 3 },
      { from: "b", to: "a", weight: -2 },
      { from: "a", to: "fim", weight: 4 },
    ];
    for (const edges of [base, [...base, { from: "a", to: "b", weight: 1 }]]) {
      const real = bellmanFord(nodes, edges, "inicio", "fim");
      const portuguese = edges.map(({ from, to, weight }) => ({ de: from, para: to, peso: weight }));
      expect(snippet(nodes, portuguese, "inicio")).toEqual({ custos: real.costs, cicloNegativo: real.negativeCycle });
    }
  },

  calendar: () => {
    const snippet = load<(lessons: { nome: string; inicio: number; fim: number }[]) => string[]>(
      CODES.calendar,
      "calendarioGuloso",
    );
    const lessons = [
      { name: "A", start: 8, end: 12 },
      { name: "B", start: 8, end: 9 },
      { name: "C", start: 9, end: 10.5 },
      { name: "D", start: 9.5, end: 11 },
      { name: "E", start: 11, end: 12 },
    ];
    const portuguese = lessons.map(({ name, start, end }) => ({ nome: name, inicio: start, fim: end }));
    expect(snippet(portuguese)).toEqual(greedyCalendar(lessons).chosenItems);
    expect(snippet([])).toEqual([]);
  },

  greedyCoverage: () => {
    const snippet = load<(universe: string[], sets: Record<string, string[]>) => string[]>(
      CODES.greedyCoverage,
      "coberturaGulosa",
    );
    const sets = { um: ["a", "b"], dois: ["b", "c", "d"], tres: ["a", "e"], quatro: ["d", "e"] };
    // o "z" não está em nenhum conjunto: os dois param sem ele
    for (const universe of [["a", "b", "c", "d", "e"], ["a", "z"], []]) {
      expect(snippet(universe, sets)).toEqual(greedyCoverage(universe, sets).solution);
    }
  },

  salesman: () => {
    type Point = { x: number; y: number };
    const nearest = load<(cities: Point[]) => number[]>(CODES.salesman, "vizinhoMaisProximo");
    const bruteForce = load<(cities: Point[]) => number[]>(CODES.salesman, "forcaBruta");
    const length = load<(cities: Point[], route: number[]) => number>(CODES.salesman, "comprimento");
    const cities = [[30, 42], [54, 89], [12, 70], [80, 15], [66, 50], [25, 10]].map(([x, y], i) => ({ name: String(i), x, y }));
    expect(nearest(cities)).toEqual(nearestNeighborRoute(cities).order);
    expect(bruteForce(cities)).toEqual(bruteForceRoute(cities).order);
    expect(length(cities, [0, 2, 1, 4, 3, 5])).toBeCloseTo(routeLength(cities, [0, 2, 1, 4, 3, 5]));
  },

  knapsack: () => {
    const snippet = load<(items: { peso: number; valor: number }[], capacity: number) => number>(
      CODES.knapsack,
      "mochila",
    );
    const items = [
      { name: "violão", weight: 1, value: 1500 },
      { name: "som", weight: 4, value: 3000 },
      { name: "notebook", weight: 3, value: 2000 },
    ];
    const portuguese = items.map((item) => ({ peso: item.weight, valor: item.value }));
    for (const capacity of [1, 3, 4, 5, 8]) {
      expect(snippet(portuguese, capacity), String(capacity)).toBe(knapsack(items, capacity).totalValue);
    }
    expect(snippet([], 4)).toBe(knapsack([], 4).totalValue);
  },

  substring: () => {
    const snippet = load<(a: string, b: string, consecutive: boolean) => number>(CODES.substring, "subcadeiaComum");
    for (const [a, b] of [["hish", "fish"], ["hish", "vista"], ["fosh", "fish"], ["abc", "xyz"], ["blue", "clues"]]) {
      expect(snippet(a, b, true), `${a} × ${b}`).toBe(commonSubstring(a, b, "substring").result.length);
      expect(snippet(a, b, false), `${a} × ${b}`).toBe(commonSubstring(a, b, "subsequence").result.length);
    }
  },

  knn: () => {
    type Ponto = { x: number; y: number; classe: Category };
    const snippet = load<(points: Ponto[], created: { x: number; y: number }, k: number) => Category>(CODES.knn, "knn");
    const points = [[20, 70], [35, 50], [40, 62], [60, 30], [55, 60], [72, 70]].map(([x, y], i) => ({
      x,
      y,
      category: (i < 3 ? "laranja" : "toranja") as Category,
    }));
    const portuguese = points.map(({ x, y, category }) => ({ x, y, classe: category }));
    // o k par inclui empates, decididos pelo vizinho mais próximo
    for (const created of [{ x: 30, y: 60 }, { x: 50, y: 55 }, { x: 70, y: 40 }]) {
      for (const k of [1, 2, 3, 4, 5]) {
        expect(snippet(portuguese, created, k), `k = ${k}`).toBe(knn(points, created, k).category);
      }
    }
  },

  knnRegression: () => {
    const snippet = load<
      (points: { x: number; y: number; valor: number }[], created: { x: number; y: number }, k: number) => number
    >(CODES.knnRegression, "regressaoKnn");
    const points = [[10, 20, 52], [15, 60, 103], [22, 35, 90], [30, 80, 121]].map(([x, y, value]) => ({ x, y, value }));
    const portuguese = points.map(({ x, y, value }) => ({ x, y, valor: value }));
    for (const k of [1, 2, 3]) {
      expect(snippet(portuguese, { x: 20, y: 40 }, k)).toBeCloseTo(knnRegression(points, { x: 20, y: 40 }, k).average);
    }
  },

  recommendation: () => {
    type Compare = (a: number[], b: number[]) => number;
    const [a, b] = [[5, 4, 2, 5, 1], [2, 1, 1, 2, 1]];
    expect(load<Compare>(CODES.recommendation, "distancia")(a, b)).toBeCloseTo(euclideanDistance(a, b));
    expect(load<(ratings: number[]) => number[]>(CODES.recommendation, "normalizar")(a)).toEqual(normalize(a));
    expect(load<Compare>(CODES.recommendation, "cosseno")(a, b)).toBeCloseTo(cosineSimilarity(a, b));
    expect(load<Compare>(CODES.recommendation, "distanciaNormalizada")(a, b)).toBeCloseTo(measure("normalized", a, b));
  },

  ocr: () => {
    const snippet = load<(pixels: number[], training: { digito: number; pixels: number[] }[], k: number) => number>(
      CODES.ocr,
      "reconhecerDigito",
    );
    const training = TRAINING.map(({ digit, pixels }) => ({ digito: digit, pixels }));
    for (let digit = 0; digit < 10; digit++) {
      // troca três pixels, para nem sempre haver um vizinho idêntico
      const pixels = digitModel(digit).map((p, i) => (i % 13 === digit % 13 ? 1 - p : p));
      for (const k of [1, 4, 5]) expect(snippet(pixels, training, k), `${digit}, k = ${k}`).toBe(recognizeDigit(pixels, k).digit);
    }
  },

  naiveBayes: () => {
    type Modelo = { vocabulario: Set<string> };
    const training = load<(messages: { texto: string; spam: boolean }[]) => Modelo>(CODES.naiveBayes, "treinar");
    const chance = load<(model: Modelo, message: string) => number>(CODES.naiveBayes, "chanceDeSpam");
    const messages = [
      { text: "ganhe dinheiro grátis agora", spam: true },
      { text: "clique aqui e ganhe prêmio", spam: true },
      { text: "reunião amanhã às dez", spam: false },
      { text: "segue o relatório em anexo", spam: false },
      { text: "vamos almoçar amanhã", spam: false },
    ];
    const portuguese = training(messages.map(({ text, spam }) => ({ texto: text, spam })));
    const real = train(messages);
    expect(portuguese.vocabulario).toEqual(real.vocabulary);
    for (const text of ["Ganhe um prêmio!", "Reunião amanhã", "grátis: relatório", "nada conhecido"]) {
      expect(chance(portuguese, text), text).toBeCloseTo(classify(real, text).spamProbability);
    }
  },
};

describe("trechos equivalentes às funções reais", () => {
  it("todo trecho exibido tem um caso", () => {
    expect(Object.keys(EQUIVALENCE)).toEqual(Object.keys(CODES));
  });

  it.each(Object.entries(EQUIVALENCE))("%s", (_key, compare) => compare());
});
