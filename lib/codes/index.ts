// Trechos de código mostrados nas páginas, separados por capítulo. São versões enxutas dos
// algoritmos, sem o registro de passos que as funções em /functions fazem para animar a tela.
// Cada trecho é testado contra a função real correspondente.
// Só no servidor: num componente cliente, todo o conteúdo voltaria para o bundle das aulas.
import "server-only";
import { CODES_CH01 } from "./ch01";
import { CODES_CH02 } from "./ch02";
import { CODES_CH03 } from "./ch03";
import { CODES_CH04 } from "./ch04";
import { CODES_CH05 } from "./ch05";
import { CODES_CH06 } from "./ch06";
import { CODES_CH07 } from "./ch07";
import { CODES_CH08 } from "./ch08";
import { CODES_CH09 } from "./ch09";
import { CODES_CH10 } from "./ch10";

export const CODES = {
  ...CODES_CH01,
  ...CODES_CH02,
  ...CODES_CH03,
  ...CODES_CH04,
  ...CODES_CH05,
  ...CODES_CH06,
  ...CODES_CH07,
  ...CODES_CH08,
  ...CODES_CH09,
  ...CODES_CH10,
};
