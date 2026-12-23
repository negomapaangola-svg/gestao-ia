import Link from "next/link";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { guardarLoja } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; erro?: string }> };

export default async function DefinicoesLoja({ searchParams }: Props) {
  const ctx = await exigirContexto(["dono", "armazem"]);
  const ehDono = ctx.papel === "dono";
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: armazens, error: erroArmazens } = await supabase.from("armazens").select("id, nome").eq("loja_id", ctx.lojaId).order("nome");
  const { data: def, error: erroDef } = await supabase.from("definicoes_loja").select("dias_parado, dias_validade").eq("loja_id", ctx.lojaId).maybeSingle();
  // Leitura separada (1111): sem a coluna, a pagina continua a funcionar e o campo nao aparece.
  const { data: stock, error: erroStock } = await supabase.from("definicoes_loja").select("stock_minimo").eq("loja_id", ctx.lojaId).maybeSingle();
  const stockMinimo = (stock as { stock_minimo: number | string | null } | null)?.stock_minimo;

  if (erroArmazens || erroDef) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
        <h1 className="text-xl font-semibold">Loja</h1>
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-vermelho p-4 text-carvao">
          <p className="text-sm">Não foi possível consultar as definições da loja.</p>
          <Link href="/definicoes/loja" className="flex h-12 items-center justify-center rounded-xl border border-cinza text-base">
            Tentar novamente
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Loja</h1>
      <form action={guardarLoja} className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4">
          {ehDono ? (
            <Input rotulo="Nome da loja" name="nome" defaultValue={ctx.lojaNome} maxLength={120} required />
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-sm">Nome da loja</span>
              <span className="font-semibold">{ctx.lojaNome}</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-sm">Moeda</span>
            <span className="font-semibold">Kz</span>
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold">Armazéns</h2>
          {(armazens ?? []).map((a) => (
            <div key={a.id}>
              <input type="hidden" name="armazem_id" value={a.id} />
              <Input rotulo="Nome do armazém" name="armazem_nome" id={`armazem_${a.id}`} defaultValue={a.nome} maxLength={60} required />
            </div>
          ))}
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold">Mercadorias</h2>
          <Input rotulo="Produto parado após (dias)" name="dias_parado" type="number" inputMode="numeric" min={1} max={365} step={1} defaultValue={def?.dias_parado ?? 30} required />
          <Input rotulo="Validade próxima em (dias)" name="dias_validade" type="number" inputMode="numeric" min={1} max={365} step={1} defaultValue={def?.dias_validade ?? 30} required />
          {ehDono && !erroStock ? (
            <Input rotulo="Stock mínimo para reposição" name="stock_minimo" type="number" inputMode="decimal" min={0} step="any" defaultValue={stockMinimo ?? 5} required />
          ) : null}
        </Card>
        {sp.erro ? <p role="alert" className="text-sm text-vermelho">{sp.erro}</p> : null}
        {sp.ok ? <p role="status" className="text-sm text-carvao">Alterações guardadas.</p> : null}
        <BotaoSubmit>Guardar</BotaoSubmit>
      </form>
    </main>
  );
}
