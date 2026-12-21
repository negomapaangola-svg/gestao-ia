"use client";
import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { SENHA_MIN, SENHA_MAX } from "@/lib/seguranca/senha";
import { trocarPalavraPasse } from "./actions";

export function FormTroca() {
  const [estado, acao] = useActionState(trocarPalavraPasse, undefined);
  return (
    <form action={acao} className="flex flex-col gap-4">
      <Input rotulo="Nova palavra-passe" name="nova" type="password" minLength={SENHA_MIN} maxLength={SENHA_MAX} required />
      <Input rotulo="Repetir" name="repetir" type="password" minLength={SENHA_MIN} maxLength={SENHA_MAX} required />
      {estado?.erro ? <span className="text-sm text-vermelho">{estado.erro}</span> : null}
      <BotaoSubmit>Guardar</BotaoSubmit>
    </form>
  );
}
