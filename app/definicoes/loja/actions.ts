"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";

function falhar(texto: string): never {
  redirect("/definicoes/loja?erro=" + encodeURIComponent(texto));
}

export async function guardarLoja(formData: FormData) {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const nome = String(formData.get("nome") ?? "").trim();
  if (nome.length < 1 || nome.length > 120) falhar("Nome da loja: 1 a 120 caracteres");
  const { error } = await supabase.from("lojas").update({ nome }).eq("id", ctx.lojaId);
  if (error) falhar("Não foi possível guardar o nome da loja.");
  revalidatePath("/", "layout");
  redirect("/definicoes/loja?ok=1");
}
