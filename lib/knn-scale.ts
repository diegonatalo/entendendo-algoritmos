/**
 * Intensidades da cor dos pontos na regressão, da menor à maior quantidade. São faixas, e não uma
 * escala contínua, porque entre 0,6 e 0,8 nem o texto claro nem o escuro chega a 4,5:1 no tema escuro.
 */
export const INTENSITIES = [0.3, 0.45, 0.6, 0.8, 1];

/** A partir desta intensidade, o número dentro do ponto passa a ser escuro. */
const DARK_TEXT_FROM = 0.8;

/** Quanto resta da cor nos dias que não são vizinhos do dia novo. */
const DIMMED = 0.4;

/** Como desenhar um ponto: a opacidade do círculo e o tom do número dentro dele. */
export type PointStyle = { opacity: number; text: "light" | "dark" | "muted" };

export function pointStyle(value: number, min: number, max: number, dimmed: boolean): PointStyle {
  const position = max > min ? (value - min) / (max - min) : 1;
  const level = Math.min(INTENSITIES.length - 1, Math.floor(position * INTENSITIES.length));
  const opacity = INTENSITIES[level];
  if (dimmed) return { opacity: opacity * DIMMED, text: "muted" };
  return { opacity, text: opacity >= DARK_TEXT_FROM ? "dark" : "light" };
}
