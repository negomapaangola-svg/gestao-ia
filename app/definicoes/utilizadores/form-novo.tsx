"use client";
import { useActionState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { adicionarUtilizador } from "./actions";

export function FormNovo() {
  const [estado, acao] = useActionState(adicionarUtilizador, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) ref.current?.reset();
  }, [estado]);
  return (
    <form ref={ref} action={acao} className="flex flex-col gap-4">
      <Input rotulo="Email" name="email" type="email" required />
      <Input rotulo="Palavra-passe provisória" name="password" type="text" minLength={8} required />
      <div className="flex flex-col gap-1">
        <label htmlFor="papel" className="text-sm">
          Papel
        </label>
        <select id="papel" name="papel" defaultValue="caixa" className="h-12 rounded-xl border border-cinza bg-bege px-4 text-base">
          <option value="caixa">Caixa</option>
          <option value="armazem">Armazém</option>
        </select>
      </div>
      {estado?.erro ? <span className="text-sm text-vermelho">{estado.erro}</span> : null}
      {estado?.ok ? <span className="text-sm">Utilizador adicionado.</span> : null}
      <BotaoSubmit>Adicionar</BotaoSubmit>
    </form>
  );
}
