import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import VendasCliente, { type ClienteOpcao, type ProdutoLinha } from "@/features/vendas/vendas-cliente";
import { paraCentimos, type Unidade } from "@/features/vendas/calculo";
import { CustosProvider, type CustosMapa } from "@/features/vendas/fluxo/custos";

export const dynamic = "force-dynamic";

type Linha = { id: string | null; nome: string | null; unidade: string | null; preco_venda: number | null; armazem_id: string | null; quantidade: number | null; ativo: boolean | null };

export default async function PaginaVendas() {
  const ctx = await exigirContexto(["dono", "caixa"]);
  const supabase = await createClient();
  const [prod, arm, cli] = await Promise.all([
    supabase.from("produtos_venda").select("id, nome, unidade, preco_venda, armazem_id, quantidade, ativo").eq("loja_id", ctx.lojaId).order("nome"),
    supabase.from("armazens").select("id, nome").eq("loja_id", ctx.lojaId),
    supabase.from("clientes").select("id, nome").eq("loja_id", ctx.lojaId).order("nome"),
  ]);
  const nomes = new Map<string, string>(((arm.data ?? []) as { id: string; nome: string }[]).map((a) => [a.id, a.nome]));
  // Produtos sem stock continuam na lista (desativados, com "Sem stock").
  const produtos: ProdutoLinha[] = ((prod.data ?? []) as Linha[])
    .filter((p) => p.id && p.armazem_id && p.ativo !== false)
    .map((p) => ({
      produtoId: p.id as string,
      armazemId: p.armazem_id as string,
      armazemNome: nomes.get(p.armazem_id as string) ?? "Armazém",
      nome: p.nome ?? "",
      unidade: (p.unidade ?? "pcs") as Unidade,
      precoCent: paraCentimos(Number(p.preco_venda ?? 0)),
      stockMil: Math.max(0, Math.round(Number(p.quantidade ?? 0) * 1000)),
    }));
  const clientes = (cli.data ?? []) as ClienteOpcao[];

  // Custos só para o Dono; o Caixa nunca os recebe. Se a chamada falhar, o carrinho funciona sem margem.
  let custos: CustosMapa = {};
  if (ctx.papel === "dono") {
    const { data, error } = await supabase.rpc("custos_produtos", { p_loja: ctx.lojaId });
    if (!error) {
      custos = Object.fromEntries(
        ((data ?? []) as { produto_id: string; preco_custo: number | null }[])
          .filter((c) => c.preco_custo !== null)
          .map((c) => [c.produto_id, paraCentimos(Number(c.preco_custo))]),
      );
    }
  }
  return (
    <CustosProvider custos={custos}>
      <VendasCliente lojaId={ctx.lojaId} produtos={produtos} clientes={clientes} />
    </CustosProvider>
  );
}
