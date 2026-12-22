"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { avaliarSenha, SENHA_MIN, SENHA_MAX } from "@/lib/seguranca/senha";

type Props = { rotulo: string; name: string; required?: boolean; type?: "password" | "text" };

export function InputPalavraPasse({ rotulo, name, required, type = "password" }: Props) {
  const id = useId();
  const raiz = useRef<HTMLDivElement>(null);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    const formulario = raiz.current?.closest("form");
    if (!formulario) return;
    const limpar = () => setMensagem("");
    formulario.addEventListener("reset", limpar);
    return () => formulario.removeEventListener("reset", limpar);
  }, []);

  return (
    <div ref={raiz} className="flex flex-col gap-1">
      <Input
        id={id}
        rotulo={rotulo}
        name={name}
        type={type}
        required={required}
        autoComplete="new-password"
        aria-describedby={`${id}-requisitos ${id}-estado`}
        onChange={(event) => {
          const avaliacao = avaliarSenha(event.currentTarget.value);
          setMensagem(avaliacao.erro ?? (avaliacao.valida ? "Comprimento válido." : ""));
        }}
      />
      <p id={`${id}-requisitos`} className="text-sm">Use de {SENHA_MIN} a {SENHA_MAX} caracteres.</p>
      <p id={`${id}-estado`} role="status" className="text-sm">{mensagem}</p>
    </div>
  );
}
