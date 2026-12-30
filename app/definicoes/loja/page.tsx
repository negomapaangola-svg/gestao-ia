import Link from "next/link";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { guardarLoja } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; erro?: string }> };

export default async function DefinicoesLoja({ searchParams }: Props) {
  const ctx = await exigirContexto(["dono"]);
  const sp = await searchParams;
  const supabase = await createClient();
  // Leitura separada (1111): sem a coluna, a pagina continua a funcionar e o campo nao aparece.
  const { data: stock, error: erroStock } = await supabase.from("definicoes_loja").select("stock_minimo").eq("loja_id", ctx.lojaId).maybeSingle();
  const stockMinimo = (stock as { stock_minimo: number | string | null } | null)?.stock_minimo;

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
        {!erroStock ? (
          <Card className="flex flex-col gap-4">
            <Input rotulo="Stock mínimo para reposição" name="stock_minimo" type="number" inputMode="decimal" min={0} step="any" defaultValue={stockMinimo ?? 5} required />
          </Card>
        ) : null}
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
