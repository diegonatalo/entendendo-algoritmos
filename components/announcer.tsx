"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

type Announce = (message: string) => void;

const AnnounceContext = createContext<Announce | null>(null);

/**
 * Região `role="status"` montada uma vez no layout das aulas, antes de qualquer resultado:
 * uma região viva criada já com o texto em geral não é lida, então as aulas escrevem aqui
 * o resumo do que aconteceu ("Encontrado em 4 tentativas") com `useAnnounce`.
 */
export const Announcer = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const [message, setMessage] = useState("");
  const [lastPathname, setLastPathname] = useState(pathname);

  // trocou de aula: o resumo da aula anterior não vale mais
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMessage("");
  }

  const announce = useCallback<Announce>((text) => {
    // a mesma frase de novo não muda o DOM e não seria lida; o espaço duro a torna diferente
    setMessage((previous) => (previous === text ? `${text} ` : text));
  }, []);

  return (
    <AnnounceContext value={announce}>
      {children}
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {message}
      </p>
    </AnnounceContext>
  );
};

const noop: Announce = () => {};

/** Escreve na região de anúncios do layout. Fora do `Announcer`, não faz nada. */
export const useAnnounce = (): Announce => useContext(AnnounceContext) ?? noop;

/** `true` quando há um `Announcer` acima (a região própria do componente fica dispensada). */
export const useHasAnnouncer = () => useContext(AnnounceContext) !== null;

/**
 * Anuncia o texto de um elemento sempre que ele muda, inclusive quando o elemento aparece.
 * Devolve a ref para pôr no elemento.
 */
export const useAnnounceText = <T extends HTMLElement>() => {
  const announce = useContext(AnnounceContext);
  const ref = useRef<T>(null);
  const lastText = useRef<string | null>(null);

  useEffect(() => {
    if (!announce || !ref.current) return;
    const text = ref.current.textContent ?? "";
    if (text === lastText.current) return;
    lastText.current = text;
    announce(text);
  });

  return ref;
};

/** Espera entre a última mudança e o anúncio, em ms. */
const SETTLE_MS = 600;

/**
 * Anuncia o resumo do resultado quando ele muda por um controle contínuo (arrastar, digitar,
 * clicar no gráfico). Espera a pessoa parar, para não ler cada valor do caminho, e não anuncia
 * o resultado que já estava na tela ao abrir a aula.
 */
export const useAnnounceChange = (summary: string) => {
  const announce = useAnnounce();
  const announced = useRef(summary);

  useEffect(() => {
    if (summary === announced.current) return;
    const timer = setTimeout(() => {
      announced.current = summary;
      announce(summary);
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [summary, announce]);
};
