import Link from "next/link";
import { ChevronRight, Clock, LogIn, LogOut, Phone, Store, Users } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { sair } from "@/app/(auth)/actions";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BotaoSubmit } from "@/components/ui/botao-submit";

export default async function Definicoes() {
  const ctx = await exigirContexto();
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
      {ctx.papel === "dono" ? (
        <Link href="/definicoes/loja">
          <Card className="flex items-center justify-between">
            <span className="flex items-center gap-3">
              <Store size={22} strokeWidth={1.8} /> Loja
            </span>
            <ChevronRight size={20} />
          </Card>
        </Link>
      ) : null}
      {ctx.papel === "dono" ? (
        <Link href="/definicoes/utilizadores">
          <Card className="flex items-center justify-between">
            <span className="flex items-center gap-3">
              <Users size={22} strokeWidth={1.8} /> Utilizadores
            </span>
            <ChevronRight size={20} />
          </Card>
        </Link>
      ) : (
        <Link href="/equipa">
          <Card className="flex items-center justify-between">
            <span className="flex items-center gap-3">
              <Phone size={22} strokeWidth={1.8} /> Equipa e contactos
            </span>
            <ChevronRight size={20} />
          </Card>
        </Link>
      )}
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
      <form action={sair}>
        <BotaoSubmit variante="secundario">
          <LogOut size={20} /> Terminar sessão
        </BotaoSubmit>
      </form>
    </main>
  );
}
