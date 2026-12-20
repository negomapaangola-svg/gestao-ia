"use client";
import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { trocarPalavraPasse } from "./actions";

export function FormTroca() {
  const [estado, acao] = useActionState(trocarPalavraPasse, undefined);
  return (
    <form action={acao} className="flex flex-col gap-4">
      <Input rotulo="Nova palavra-passe" name="nova" type="password" minLength={8} required />
      <Input rotulo="Repetir" name="repetir" type="password" minLength={8} required />
      {estado?.erro ? <span className="text-sm text-vermelho">{estado.erro}</span> : null}
      <BotaoSubmit>Guardar</BotaoSubmit>
    </form>
  );
}
