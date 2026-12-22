"use client";
import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { entrar } from "./actions";

export function FormAuth(_props: { modo?: "entrar" }) {
  const [estado, acao] = useActionState(entrar, undefined);
  return (
    <form action={acao} className="flex flex-col gap-4">
      <Input rotulo="Email" name="email" type="email" autoComplete="email" required />
      <Input
        rotulo="Palavra-passe"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={estado?.erro ? true : undefined}
        aria-describedby={estado?.erro ? "auth-erro" : undefined}
      />
      <div role="alert" id="auth-erro" className={estado?.erro ? "text-sm text-vermelho" : "sr-only"}>
        {estado?.erro}
      </div>
      <BotaoSubmit>Entrar</BotaoSubmit>
    </form>
  );
}
