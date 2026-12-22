import { createClient } from "@/lib/supabase/server";
import type { Papel } from "@/lib/modulos";
import type { Armazem, Produto, Unidade } from "./tipos";

type Linha = {
  id: string;
  nome: string;
  unidade: Unidade;
  preco_venda: number | string;
  validade: string | null;
  armazem_id: string | null;
  quantidade: number | string | null;
};

export async function listarMercadorias(
  lojaId: string,
  papel: Papel,
): Promise<{ produtos: Produto[]; armazens: Armazem[]; erroLista: boolean; erroArmazens: boolean }> {
  const supabase = await createClient();
  const { data: arm, error: erroArm } = await supabase.from("armazens").select("id, nome").eq("loja_id", lojaId);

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

  const armazens = ((arm ?? []) as Armazem[]).sort((a, b) =>
    a.nome === "Loja" ? -1 : b.nome === "Loja" ? 1 : a.nome.localeCompare(b.nome),
  );
  const produtos = [...mapa.values()].sort((a, b) => a.nome.localeCompare(b.nome));
  return { produtos, armazens, erroLista: !!resposta.error, erroArmazens: !!erroArm };
}
