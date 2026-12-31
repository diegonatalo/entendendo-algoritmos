// números em português: vírgula decimal, sem separador de milhar (para ele, use toLocaleString)

/** 0.5 vira "0,5". Com `digits`, sempre essa quantidade de casas; sem, só as que o número tem. */
export function formatDecimal(value: number, digits?: number): string {
  // 15 algarismos significativos descartam o erro do ponto flutuante: 0,1 + 0,2 dá 0,3
  const text = digits === undefined ? String(Number(value.toPrecision(15))) : value.toFixed(digits);
  return text.replace(".", ",");
}

/** Número e nome concordando: 1 vira "1 voto" e 3, "3 votos". */
export function formatCount(value: number, singular: string, plural: string): string {
  return `${value} ${value === 1 ? singular : plural}`;
}

/** Lista de números: com algum decimal, o ponto e vírgula separa os itens ("0,5; 2"). */
export function formatList(values: number[]): string {
  return values.map((n) => formatDecimal(n)).join(values.every(Number.isInteger) ? ", " : "; ");
}
