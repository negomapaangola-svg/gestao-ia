import Link from "next/link";
import { ChevronRight, LogOut } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { PAPEIS_ROTA, navegacaoDoPapel } from "@/lib/modulos";
import { sair } from "@/app/(auth)/actions";
import { Card } from "@/components/ui/card";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { ICONES_NAV } from "@/components/ui/icones-nav";

export default async function Mais() {
  const ctx = await exigirContexto([...PAPEIS_ROTA["/mais"]]);
  const nav = navegacaoDoPapel(ctx.papel);
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4 md:max-w-3xl">
      <h1 className="text-xl font-semibold text-carvao">Mais</h1>
      {nav.mais.map((g) => (
        <section key={g.titulo} aria-labelledby={`grupo-${g.titulo}`} className="flex flex-col gap-2">
          <h2 id={`grupo-${g.titulo}`} className="text-sm font-semibold text-carvao">{g.titulo}</h2>
          {g.itens.map((i) => {
            const Icone = ICONES_NAV[i.icone];
            return (
              <Link key={i.href} href={i.href} className="block">
                <Card className="flex min-h-12 items-center justify-between">
                  <span className="flex items-center gap-3 text-carvao">
                    <Icone size={22} strokeWidth={1.8} aria-hidden /> {i.titulo}
                  </span>
                  <ChevronRight size={20} aria-hidden />
                </Card>
              </Link>
            );
          })}
        </section>
      ))}
      <form action={sair}>
        <BotaoSubmit variante="secundario">
          <LogOut size={20} aria-hidden /> Terminar sessão
        </BotaoSubmit>
      </form>
    </main>
  );
}
