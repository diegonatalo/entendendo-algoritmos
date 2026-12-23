// leitura e geração de listas de números digitadas nos formulários

// "3, 5; 8 2" vira [3, 5, 8, 2]; texto que não é número vira NaN para a página validar
export function readNumbers(text: string): number[] {
  return text.split(/[\s,;]+/).filter(Boolean).map(Number);
}

// "0,5" e "0.5" viram 0.5; o que não é um número decimal positivo vira null
export function readDecimal(text: string): number | null {
  const normalized = text.trim().replace(",", ".");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function randomNumbers(quantity: number): string {
  return Array.from({ length: quantity }, () =>
    Math.floor(Math.random() * 99 + 1),
  ).join(", ");
}
