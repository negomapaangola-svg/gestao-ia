"use client";
import { useActionState, useState } from "react";
import { Input } from "@/components/ui/input";
import { InputPalavraPasse } from "@/components/ui/input-palavra-passe";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { trocarPalavraPasse } from "./actions";

export function FormTroca() {
  const [estado, acao] = useActionState(trocarPalavraPasse, undefined);
  const [editado, setEditado] = useState(false);
  return (
    <form
      action={(dados) => {
        setEditado(false);
        acao(dados);
      }}
      onInput={() => setEditado(true)}
      className="flex flex-col gap-4"
    >
      <InputPalavraPasse rotulo="Nova palavra-passe" name="nova" required />
      <Input rotulo="Repetir" name="repetir" type="password" autoComplete="new-password" required />
      {estado?.erro && !editado ? <span className="text-sm text-vermelho">{estado.erro}</span> : null}
      <BotaoSubmit>Guardar</BotaoSubmit>
    </form>
  );
}
