"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";

function inteiro(v: FormDataEntryValue | null): number {
  const s = String(v ?? "").trim();
  return /^\d{1,3}$/.test(s) ? Number(s) : NaN;
}

export async function guardarLoja(formData: FormData) {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const nome = String(formData.get("nome") ?? "").trim();
  if (nome.length < 1 || nome.length > 120) redirect("/definicoes/loja?erro=" + encodeURIComponent("Nome da loja: 1 a 120 caracteres"));
  const parado = inteiro(formData.get("dias_parado"));
  const validade = inteiro(formData.get("dias_validade"));
  if (!(parado >= 1 && parado <= 365) || !(validade >= 1 && validade <= 365)) {
    redirect("/definicoes/loja?erro=" + encodeURIComponent("Dias: valor inteiro entre 1 e 365"));
  }
  const { error: e1 } = await supabase.from("lojas").update({ nome }).eq("id", ctx.lojaId);
  if (e1) redirect("/definicoes/loja?erro=" + encodeURIComponent(e1.message));
  const ids = formData.getAll("armazem_id").map(String);
  const nomes = formData.getAll("armazem_nome").map(String);
  for (let i = 0; i < ids.length; i++) {
    const { error } = await supabase.rpc("renomear_armazem", { p_loja: ctx.lojaId, p_armazem: ids[i], p_nome: nomes[i] ?? "" });
    if (error) redirect("/definicoes/loja?erro=" + encodeURIComponent(error.message));
  }
  const { error: e3 } = await supabase.rpc("guardar_definicoes_loja", { p_loja: ctx.lojaId, p_dias_parado: parado, p_dias_validade: validade });
  if (e3) redirect("/definicoes/loja?erro=" + encodeURIComponent(e3.message));
  revalidatePath("/", "layout");
  redirect("/definicoes/loja?ok=1");
}
