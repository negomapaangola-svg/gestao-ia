"use client";
import { useActionState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { Toast } from "@/components/ui/estados";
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
      {estado?.erro && <div id="auth-erro" className="[&_.gia-toast]:static [&_.gia-toast]:flex [&_.gia-toast]:w-full [&_.gia-toast]:translate-x-0 [&_.gia-toast]:items-start [&_.gia-toast]:gap-2 [&_svg]:size-5 [&_svg]:shrink-0"><Toast message={estado.erro} error /></div>}
      <BotaoSubmit>{modo === "entrar" ? "Entrar" : "Criar conta"}</BotaoSubmit>
      <Link href={modo === "entrar" ? "/registo" : "/login"} className="text-center text-sm text-carvao underline">
        {modo === "entrar" ? "Criar conta" : "Já tenho conta"}
      </Link>
    </form>
  );
}
