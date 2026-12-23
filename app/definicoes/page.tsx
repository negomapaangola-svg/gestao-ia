import Link from "next/link";
import { ChevronRight, Clock, LogIn, Store } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { PAPEIS_ROTA } from "@/lib/modulos";
import { sair } from "@/app/(auth)/actions";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BotaoTerminarSessao } from "@/components/ui/botao-terminar-sessao";

export default async function Definicoes() {
  const ctx = await exigirContexto([...PAPEIS_ROTA["/definicoes"]]);
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Definições</h1>
      <Card className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-semibold">{ctx.lojaNome}</span>
          <span className="text-sm">{ctx.email}</span>
        </div>
        <Badge>{ctx.papel}</Badge>
      </Card>
      <Link href="/entrada">
        <Card className="flex items-center justify-between">
          <span className="flex items-center gap-3">
            <LogIn size={22} strokeWidth={1.8} /> Entrada
          </span>
          <ChevronRight size={20} />
        </Card>
      </Link>
      <Link href="/definicoes/loja">
        <Card className="flex items-center justify-between">
          <span className="flex items-center gap-3">
            <Store size={22} strokeWidth={1.8} /> Loja
          </span>
          <ChevronRight size={20} />
        </Card>
      </Link>
      {ctx.papel === "dono" ? (
        <Link href="/definicoes/turnos">
          <Card className="flex items-center justify-between">
            <span className="flex items-center gap-3">
              <Clock size={22} strokeWidth={1.8} /> Turnos
            </span>
            <ChevronRight size={20} />
          </Card>
        </Link>
      ) : null}
      <BotaoTerminarSessao acao={sair} />
    </main>
  );
}
