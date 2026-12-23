import { createClient } from "@/lib/supabase/server";
import type { Papel } from "@/lib/modulos";
import type { Armazem, Produto, Unidade } from "./tipos";
import type { LinhaEstado, ProdutoEstado } from "./estado";

type Linha = {
  id: string;
  nome: string;
  unidade: Unidade;
  preco_venda: number | string;
  validade: string | null;
  armazem_id: string | null;
  quantidade: number | string | null;
};

function doEstado(linhas: LinhaEstado[]): ProdutoEstado[] {
  return linhas.map((l) => {
    const stock: Record<string, number> = {};
    for (const [armazemId, q] of Object.entries(l.stock_por_armazem ?? {})) stock[armazemId] = Number(q);
    return {
      id: l.produto_id,
      nome: l.nome,
      unidade: l.unidade,
      preco_venda: Number(l.preco_venda),
      validade: l.validade,
      stock,
      diasValidade: l.dias_validade,
      falta: l.falta,
      validadeProxima: l.validade_proxima,
      parado: l.parado,
      diasParado: l.dias_parado,
      margemPct: l.margem_pct === null ? null : Number(l.margem_pct),
    };
  });
}

export async function listarMercadorias(
  lojaId: string,
  papel: Papel,
): Promise<{ produtos: ProdutoEstado[]; armazens: Armazem[]; erroLista: boolean; erroArmazens: boolean }> {
  const supabase = await createClient();
  const { data: arm, error: erroArm } = await supabase.from("armazens").select("id, nome").eq("loja_id", lojaId);
  const armazens = ((arm ?? []) as Armazem[]).sort((a, b) =>
    a.nome === "Loja" ? -1 : b.nome === "Loja" ? 1 : a.nome.localeCompare(b.nome),
  );

  // Estado calculado no servidor (1104). Se a funcao ainda nao existir na base, usa o caminho anterior.
  const estado = await supabase.rpc("estado_mercadorias", { p_loja: lojaId });
  if (!estado.error) {
    return { produtos: doEstado((estado.data ?? []) as unknown as LinhaEstado[]), armazens, erroLista: false, erroArmazens: !!erroArm };
  }

  // O Caixa le a vista sem custo; Dono e Armazem leem pela funcao que valida o papel.
  const resposta =
    papel === "caixa"
      ? await supabase
          .from("produtos_venda")
          .select("id, nome, unidade, preco_venda, validade, armazem_id, quantidade")
          .eq("loja_id", lojaId)
      : await supabase.rpc("listar_mercadorias_gestao", { p_loja: lojaId });

  const linhas = (resposta.data ?? []) as unknown as Linha[];
  const mapa = new Map<string, Produto>();
  for (const l of linhas) {
    let p = mapa.get(l.id);
    if (!p) {
      p = {
        id: l.id,
        nome: l.nome,
        unidade: l.unidade,
        preco_venda: Number(l.preco_venda),
        validade: l.validade,
        stock: {},
      };
      mapa.set(l.id, p);
    }
    if (l.armazem_id) p.stock[l.armazem_id] = (p.stock[l.armazem_id] ?? 0) + Number(l.quantidade ?? 0);
  }

  const produtos = [...mapa.values()].sort((a, b) => a.nome.localeCompare(b.nome));
  return { produtos, armazens, erroLista: !!resposta.error, erroArmazens: !!erroArm };
}
