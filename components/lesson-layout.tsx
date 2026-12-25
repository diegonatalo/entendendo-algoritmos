import type { ReactNode } from "react";

/**
 * Props de toda aula. A explicação chega pronta do `page.tsx` (Server Component, ver
 * `LessonExplanation`): assim o texto de cada aula vai no HTML e no payload só daquela página,
 * e não no JavaScript de todas.
 */
export type LessonProps = { explanation: ReactNode };

/** O `<main>` de uma aula. `gap` muda o espaço entre as seções. */
export const LessonPage = ({
  gap = "gap-10",
  children,
}: {
  gap?: "gap-10" | "gap-12" | "gap-14";
  children: ReactNode;
}) => {
  return (
    <main
      id="conteudo"
      className={`mx-auto flex w-full max-w-5xl flex-col ${gap} px-5 pb-14 pt-5 sm:px-10`}
    >
      {children}
    </main>
  );
};

/** Cabeçalho de uma aula: título, o texto de abertura (children) e a explicação. */
export const LessonHeader = ({
  title,
  explanation,
  children,
}: {
  title: string;
  explanation: ReactNode;
  children: ReactNode;
}) => {
  return (
    <header className="fade-up flex flex-col gap-4">
      <h1 className="text-[clamp(2.25rem,12vw,3rem)] font-extrabold leading-[0.95] tracking-tighter text-balance sm:text-6xl">
        {title}
      </h1>
      {children}
      {explanation}
    </header>
  );
};
