import { cn } from "@/lib/cn";

/** O livro citado, quem o escreveu e que este site não é oficial. Aparece na landing e na lista de capítulos. */
export const BookNotice = ({ className }: { className?: string }) => (
  <p className={cn("text-sm text-pretty text-zinc-400", className)}>
    Projeto independente, inspirado no livro <cite>Entendendo Algoritmos</cite> (
    <cite lang="en">Grokking Algorithms</cite>), de Aditya Bhargava. Não tem vínculo com o livro nem com o autor.
  </p>
);
