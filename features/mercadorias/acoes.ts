"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { exigirContexto } from "@/lib/sessao";
import { quantidadeValida } from "./util";
import type { EntradaInput, ResultadoEntrada } from "./tipos";

export async function registarEntrada(entrada: EntradaInput): Promise<ResultadoEntrada> {
  await exigirContexto(["dono", "armazem"]);

  const unidade = entrada.unidade;
  if (!entrada.produtoId && (!entrada.nome?.trim() || !unidade)) {
    return { ok: false, erro: "Indique o nome e a unidade do produto novo." };
  }
  if (!Number.isFinite(entrada.custo) || entrada.custo < 0) {
    return { ok: false, erro: "O custo é obrigatório." };
  }
  if (unidade && !quantidadeValida(unidade, entrada.quantidade)) {
    return { ok: false, erro: unidade === "pcs" ? "Pcs só aceita quantidades inteiras." : "Quantidade inválida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("registar_entrada_stock", {
    p_armazem_id: entrada.armazemId,
    p_quantidade: entrada.quantidade,
    p_custo: entrada.custo,
    p_preco_venda: entrada.precoVenda,
    p_validade: entrada.validade,
    p_produto_id: entrada.produtoId,
    p_nome: entrada.nome,
    p_unidade: unidade,
  });

  if (error) {
    if (error.code === "23514") return { ok: false, erro: "Pcs só aceita quantidades inteiras." };
    if (error.code === "42501") return { ok: false, erro: "Sem permissão para registar mercadoria." };
    return { ok: false, erro: "Não foi possível registar a entrada. Tente de novo." };
  }

  revalidatePath("/mercadorias");
  return { ok: true };
}
