import { useAnnounceText, useHasAnnouncer } from "@/components/announcer";
import { cn } from "@/lib/cn";

export const Stat = ({
  label,
  value,
  tone,
  small,
}: {
  label: string;
  value: string;
  tone: string;
  small?: boolean;
}) => {
  return (
    <div className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="text-sm text-zinc-500">{label}</div>
      <div
        className={cn(
          "mt-1 wrap-break-word font-display font-bold tracking-tight",
          small ? "text-base leading-8" : "text-3xl",
          tone,
        )}
      >
        {value}
      </div>
    </div>
  );
};

/** `mark`: sinal que acompanha a cor na tela, para o estado não depender só dela. */
export const Legend = ({ color, text, mark }: { color: string; text: string; mark?: string }) => {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className={cn("h-3.5 w-3.5 rounded", mark && "text-center text-[10px] leading-3.5", color)}>
        {mark}
      </span>
      {text}
    </span>
  );
};

/**
 * Área que rola por dentro (tabela larga, árvore, lista comprida). Recebe o foco, para rolar com
 * as setas em qualquer navegador, e `label` diz ao leitor de tela o que há nela.
 */
export const ScrollArea = ({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    tabIndex={0}
    role="region"
    aria-label={label}
    className={cn("overflow-x-auto focus-visible:outline-2 focus-visible:outline-focus", className)}
  >
    {children}
  </div>
);

// Gráficos em SVG encolhem junto com a tela e o texto dentro deles ficaria ilegível no
// celular. Aqui o gráfico mantém uma largura mínima (a da escala natural) e rola para os lados.
export const ScrollableChart = ({
  label,
  minWidthValue,
  children,
}: {
  label: string;
  minWidthValue: number;
  children: React.ReactNode;
}) => {
  return (
    <div className="flex flex-col gap-1">
      <ScrollArea label={`${label}, use as setas para rolar`} className="rounded-lg">
        <div style={{ minWidth: minWidthValue }}>{children}</div>
      </ScrollArea>
      <p className="text-center text-xs text-zinc-400 sm:hidden">
        Arraste para os lados para ver o gráfico inteiro.
      </p>
    </div>
  );
};

export const navigationButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-zinc-700 px-5 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-zinc-700 disabled:hover:text-zinc-300 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:border-zinc-700 aria-disabled:hover:text-zinc-300";

export const primaryButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-primary-400 px-6 font-semibold text-primary-950 transition hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:bg-primary-300 hover:shadow-[0_14px_34px_-12px_rgb(52_211_153/0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-0 active:bg-primary-500";

/** Botão de contorno, para a ação secundária ao lado do `primaryButton`. */
export const secondaryButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-zinc-700 px-6 font-semibold text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/**
 * Descrição do passo atual. Quando a pessoa avança, volta ou pula para outro passo, o leitor de
 * tela lê o novo texto sem ela precisar procurá-lo. Dentro do layout das aulas o texto vai para a
 * região de anúncios do `Announcer`, que já existe antes do resultado aparecer (uma região viva
 * montada junto com o texto em geral não é lida); fora dele, o próprio parágrafo é a região viva.
 */
export const StepDescription = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  const ref = useAnnounceText<HTMLParagraphElement>();
  const hasAnnouncer = useHasAnnouncer();
  return hasAnnouncer ? (
    <p ref={ref} className={className}>
      {children}
    </p>
  ) : (
    <p ref={ref} role="status" aria-live="polite" aria-atomic="true" className={className}>
      {children}
    </p>
  );
};

/**
 * Botão que não pode ser `disabled` porque pode estar com o foco quando deixa de valer (fim da
 * lista de passos): com `disabled` o foco cairia no `<body>`. Fica `aria-disabled` e ignora o clique.
 */
const StepButton = ({
  unavailable,
  onClick,
  children,
}: {
  unavailable: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    className={navigationButton}
    aria-disabled={unavailable || undefined}
    onClick={() => {
      if (!unavailable) onClick();
    }}
  >
    {children}
  </button>
);

export const StepControls = ({
  currentStep,
  total,
  onChange,
  goToEnd = true,
}: {
  currentStep: number;
  total: number;
  onChange: (step: number) => void;
  goToEnd?: boolean;
}) => {
  const final = currentStep >= total - 1;
  return (
    <div className="flex flex-wrap gap-2">
      <StepButton unavailable={currentStep === 0} onClick={() => onChange(currentStep - 1)}>
        ← Anterior
      </StepButton>
      <StepButton unavailable={final} onClick={() => onChange(currentStep + 1)}>
        Próximo →
      </StepButton>
      {goToEnd && (
        <StepButton unavailable={final} onClick={() => onChange(total - 1)}>
          Ir ao fim
        </StepButton>
      )}
    </div>
  );
};

/**
 * Mensagem de erro de um formulário. A região `role="alert"` fica sempre montada (vazia e
 * escondida quando não há erro), para o leitor de tela ler o erro assim que ele aparece.
 */
export const ErrorMessage = ({ message, id }: { message: string; id?: string }) => (
  <p id={id} role="alert" className={message ? "text-sm text-danger-ink-400" : "sr-only"}>
    {message}
  </p>
);

/** Campo de texto: borda `field` com 3:1 nos dois temas e, no foco, o mesmo contorno dos botões. */
export const inputClass =
  "w-full rounded-xl border border-field bg-zinc-950 px-4 py-3 text-zinc-100 placeholder:text-zinc-600 transition-colors focus:border-primary-400 focus:outline-2 focus:outline-offset-2 focus:outline-focus";

export const inputMono = inputClass.replace("text-zinc-100", "font-mono text-zinc-100");
