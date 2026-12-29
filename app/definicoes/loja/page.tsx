import Link from "next/link";
import { exigirContexto } from "@/lib/sessao";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { guardarLoja } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; erro?: string }> };

export default async function DefinicoesLoja({ searchParams }: Props) {
  const ctx = await exigirContexto(["dono"]);
  const sp = await searchParams;

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Loja</h1>
      <form action={guardarLoja} className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4">
          <Input rotulo="Nome da loja" name="nome" defaultValue={ctx.lojaNome} maxLength={120} required />
          <div className="flex items-center justify-between">
            <span className="text-sm">Moeda</span>
            <span className="font-semibold">Kz</span>
          </div>
        </Card>
        {sp.erro ? <p role="alert" className="text-sm text-vermelho">{sp.erro}</p> : null}
        {sp.ok ? <p role="status" className="text-sm text-carvao">Alterações guardadas.</p> : null}
        <BotaoSubmit>Guardar</BotaoSubmit>
      </form>
      <Link href="/mercadorias/definicoes" className="py-3 text-center text-carvao underline">
        Armazéns e mercadorias
      </Link>
    </main>
  );
}
