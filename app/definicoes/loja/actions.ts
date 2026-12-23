"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";

const PARCIAL = " Parte das alterações pode já estar guardada.";

function inteiro(v: FormDataEntryValue | null): number {
  const s = String(v ?? "").trim();
  return /^\d{1,3}$/.test(s) ? Number(s) : NaN;
}

function decimal(v: FormDataEntryValue | null): number {
  const s = String(v ?? "").trim().replace(",", ".");
  return /^\d{1,9}(\.\d{1,3})?$/.test(s) ? Number(s) : NaN;
}

function falhar(texto: string): never {
  redirect("/definicoes/loja?erro=" + encodeURIComponent(texto));
}

export async function guardarLoja(formData: FormData) {
  const ctx = await exigirContexto(["dono", "armazem"]);
  const ehDono = ctx.papel === "dono";
  const supabase = await createClient();
  const nome = String(formData.get("nome") ?? "").trim();
  if (ehDono && (nome.length < 1 || nome.length > 120)) falhar("Nome da loja: 1 a 120 caracteres");
  const parado = inteiro(formData.get("dias_parado"));
  const validade = inteiro(formData.get("dias_validade"));
  if (!(parado >= 1 && parado <= 365) || !(validade >= 1 && validade <= 365)) {
    falhar("Dias: valor inteiro entre 1 e 365");
  }
  const temStock = ehDono && formData.has("stock_minimo");
  const stockMinimo = temStock ? decimal(formData.get("stock_minimo")) : 0;
  if (temStock && !(stockMinimo >= 0)) falhar("Stock mínimo: número igual ou superior a 0");
  if (ehDono) {
    const { error: e1 } = await supabase.from("lojas").update({ nome }).eq("id", ctx.lojaId);
    if (e1) falhar("Não foi possível guardar o nome da loja.");
  }
  const ids = formData.getAll("armazem_id").map(String);
  const nomes = formData.getAll("armazem_nome").map(String);
  for (let i = 0; i < ids.length; i++) {
    const { error } = await supabase.rpc("renomear_armazem", { p_loja: ctx.lojaId, p_armazem: ids[i], p_nome: nomes[i] ?? "" });
    if (error) falhar("Não foi possível guardar os armazéns." + PARCIAL);
  }
  const { error: e3 } = await supabase.rpc("guardar_definicoes_loja", { p_loja: ctx.lojaId, p_dias_parado: parado, p_dias_validade: validade });
  if (e3) falhar("Não foi possível guardar os dias." + PARCIAL);
  if (temStock) {
    const { error: e4 } = await supabase.rpc("guardar_stock_minimo", { p_loja: ctx.lojaId, p_stock_minimo: stockMinimo });
    if (e4) falhar("Não foi possível guardar o stock mínimo." + PARCIAL);
  }
  revalidatePath("/", "layout");
  redirect("/definicoes/loja?ok=1");
}
