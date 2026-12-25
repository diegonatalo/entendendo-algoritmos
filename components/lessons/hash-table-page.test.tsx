import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HashTablePage } from "@/components/lessons/hash-table-page";

// o jsdom não expõe os campos pelo nome no formulário (form.key)
const submit = (labels: Record<string, string>, values: Record<string, string>) => {
  const fields = Object.fromEntries(
    Object.entries(labels).map(([name, label]) => [name, screen.getByLabelText<HTMLInputElement>(label)]),
  );
  for (const [name, value] of Object.entries(values)) fireEvent.change(fields[name], { target: { value } });
  const [first] = Object.values(fields);
  Object.assign(first.form!, fields);
  fireEvent.submit(first.form!);
};
const insert = (key: string, value: string) => submit({ key: "Chave", value: "Valor" }, { key, value });
const lookup = (busca: string) => submit({ busca: "Chave a buscar" }, { busca });

describe("HashTablePage", () => {
  it("a busca de uma chave sem valor diz que não há valor", () => {
    render(<HashTablePage explanation={null} />);
    insert("sal", "");
    lookup("sal");
    expect(screen.getByText(/Encontrado após 1 comparação: sem valor\.$/)).toBeInTheDocument();
  });

  it("a busca de uma chave com valor mostra o valor", () => {
    render(<HashTablePage explanation={null} />);
    insert("sal", "R$ 0,99");
    lookup("sal");
    expect(screen.getByText(/Encontrado após 1 comparação: R\$ 0,99\.$/)).toBeInTheDocument();
  });
});
