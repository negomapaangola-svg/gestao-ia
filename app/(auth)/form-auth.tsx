"use client";
import { useActionState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { entrar, registar } from "./actions";

export function FormAuth({ modo }: { modo: "entrar" | "registar" }) {
  const [estado, acao] = useActionState(modo === "entrar" ? entrar : registar, undefined);
  return (
    <form action={acao} className="flex flex-col gap-4">
      <Input rotulo="Email" name="email" type="email" autoComplete="email" required />
      <Input
        rotulo="Palavra-passe"
        name="password"
        type="password"
        autoComplete={modo === "entrar" ? "current-password" : "new-password"}
        minLength={modo === "registar" ? 8 : undefined}
        required
        aria-invalid={estado?.erro ? true : undefined}
        aria-describedby={estado?.erro ? "auth-erro" : undefined}
      />
      <div role="alert" id="auth-erro" className={estado?.erro ? "text-sm text-vermelho" : "sr-only"}>
        {estado?.erro}
      </div>
      <BotaoSubmit>{modo === "entrar" ? "Entrar" : "Criar conta"}</BotaoSubmit>
      <Link href={modo === "entrar" ? "/registo" : "/login"} className="text-center text-sm text-carvao underline">
        {modo === "entrar" ? "Criar conta" : "Já tenho conta"}
      </Link>
    </form>
  );
}
