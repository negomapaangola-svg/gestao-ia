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

function falhar(texto: string): never {
  redirect("/mercadorias/definicoes?erro=" + encodeURIComponent(texto));
}

export async function guardarDefinicoesMercadorias(formData: FormData) {
  const ctx = await exigirContexto(["dono", "armazem"]);
  const supabase = await createClient();
  const parado = inteiro(formData.get("dias_parado"));
  const validade = inteiro(formData.get("dias_validade"));
  if (!(parado >= 1 && parado <= 365) || !(validade >= 1 && validade <= 365)) {
    falhar("Dias: valor inteiro entre 1 e 365");
  }
  const ids = formData.getAll("armazem_id").map(String);
  const nomes = formData.getAll("armazem_nome").map(String);
  for (let i = 0; i < ids.length; i++) {
    const { error } = await supabase.rpc("renomear_armazem", { p_loja: ctx.lojaId, p_armazem: ids[i], p_nome: nomes[i] ?? "" });
    if (error) falhar(error.code === "23505" ? "Já existe um armazém com esse nome." + PARCIAL : "Não foi possível guardar os armazéns." + PARCIAL);
  }
  const { error } = await supabase.rpc("guardar_definicoes_loja", { p_loja: ctx.lojaId, p_dias_parado: parado, p_dias_validade: validade });
  if (error) falhar("Não foi possível guardar os dias." + PARCIAL);
  revalidatePath("/", "layout");
  redirect("/mercadorias/definicoes?ok=1");
}
