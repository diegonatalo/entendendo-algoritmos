"use client";

import { useId, type Ref } from "react";
import { ErrorMessage, inputClass } from "@/components/ui";

type NumberListFieldProps = {
  label: string;
  value: string;
  onChange: (text: string) => void;
  /** Mensagem do último envio recusado, ou vazio. Quem recusa leva o foco ao campo pela `ref`. */
  error: string;
  placeholder: string;
  required?: boolean;
  ref: Ref<HTMLInputElement>;
};

/** Campo de uma lista de números, com a regra do separador e o erro ligados ao campo. */
export const NumberListField = ({ label, value, onChange, error, placeholder, required, ref }: NumberListFieldProps) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
        {label}
        <input
          ref={ref}
          className={inputClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error ${id}-hint` : `${id}-hint`}
        />
      </label>
      <p id={`${id}-hint`} className="text-xs text-zinc-400">
        A vírgula separa os números. Nos decimais, use ponto: 1.5
      </p>
      <ErrorMessage id={`${id}-error`} message={error} />
    </div>
  );
};
