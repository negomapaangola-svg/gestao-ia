"use server";

import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";

export type Resultado = { ok: boolean; erro?: string; faltaCent?: number };

export async function registarPagamento(clienteId: string, valorCent: number, metodo: string): Promise<Resultado> {
  const ctx = await exigirContexto(["dono", "caixa"]);
  if (!Number.isInteger(valorCent) || valorCent <= 0) return { ok: false, erro: "Valor invalido." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("registar_pagamento_fiado", {
    p_loja: ctx.lojaId,
    p_cliente: clienteId,
    p_valor: valorCent / 100,
    p_metodo: metodo,
  });
  if (error) return { ok: false, erro: error.message };
  const falta = Number((data as { falta?: number } | null)?.falta ?? 0);
  return { ok: true, faltaCent: Math.round(falta * 100) };
}

export async function editarCliente(clienteId: string, nome: string, telefone: string): Promise<Resultado> {
  const ctx = await exigirContexto(["dono", "caixa"]);
  const supabase = await createClient();
  const { error } = await supabase.rpc("editar_cliente", {
    p_loja: ctx.lojaId,
    p_cliente: clienteId,
    p_nome: nome,
    p_telefone: telefone,
  });
  if (error) return { ok: false, erro: error.message };
  return { ok: true };
}
