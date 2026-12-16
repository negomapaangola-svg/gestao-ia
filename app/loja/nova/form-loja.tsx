"use client";
import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { criarLoja } from "./actions";

export function FormLoja() {
  const [estado, acao] = useActionState(criarLoja, undefined);
  return (
    <form action={acao} className="flex flex-col gap-4">
      <Input rotulo="Nome da loja" name="nome" required maxLength={120} erro={estado?.erro} />
      <BotaoSubmit>Criar loja</BotaoSubmit>
    </form>
  );
}
