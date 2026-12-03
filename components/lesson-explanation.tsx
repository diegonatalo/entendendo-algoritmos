import "server-only";
import { Explanation } from "@/components/explanation";
import { CODES } from "@/lib/codes";
import { EXPLANATIONS } from "@/lib/explanations";

export type ExplanationId = keyof typeof EXPLANATIONS;
export type CodeId = keyof typeof CODES;

/**
 * Explicação e código de uma aula, lidos no servidor. Use só em `page.tsx` (Server Component):
 * importado num componente cliente, levaria de novo todas as explicações para o bundle, e o
 * `server-only` faz o build falhar.
 */
export const LessonExplanation = ({ id, code }: { id: ExplanationId; code?: CodeId }) => {
  const { simple, technique } = EXPLANATIONS[id];
  return <Explanation simple={simple} technique={technique} code={code && CODES[code]} />;
};
