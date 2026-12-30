"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";

const PARCIAL = " Parte das alterações pode já estar guardada.";

function decimal(v: FormDataEntryValue | null): number {
  const s = String(v ?? "").trim().replace(",", ".");
  return /^\d{1,9}(\.\d{1,3})?$/.test(s) ? Number(s) : NaN;
}

function falhar(texto: string): never {
  redirect("/definicoes/loja?erro=" + encodeURIComponent(texto));
}

export async function guardarLoja(formData: FormData) {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const nome = String(formData.get("nome") ?? "").trim();
  if (nome.length < 1 || nome.length > 120) falhar("Nome da loja: 1 a 120 caracteres");
  const temStock = formData.has("stock_minimo");
  const stockMinimo = temStock ? decimal(formData.get("stock_minimo")) : 0;
  if (temStock && !(stockMinimo >= 0)) falhar("Stock mínimo: número igual ou superior a 0");
  const { error } = await supabase.from("lojas").update({ nome }).eq("id", ctx.lojaId);
  if (error) falhar("Não foi possível guardar o nome da loja.");
  if (temStock) {
    const { error: erroStock } = await supabase.rpc("guardar_stock_minimo", { p_loja: ctx.lojaId, p_stock_minimo: stockMinimo });
    if (erroStock) falhar("Não foi possível guardar o stock mínimo." + PARCIAL);
  }
  revalidatePath("/", "layout");
  redirect("/definicoes/loja?ok=1");
}
