"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function atribuirTurno(formData: FormData) {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const funcionario = String(formData.get("funcionario") ?? "");
  const turno = String(formData.get("turno_id") ?? "");
  if (!UUID.test(funcionario)) redirect("/definicoes/utilizadores");
  const base = `/definicoes/utilizadores/${funcionario}`;
  if (turno && !UUID.test(turno)) redirect(base + "?erro=" + encodeURIComponent("Turno inválido"));
  const { error } = await supabase.rpc("atribuir_turno", { p_loja: ctx.lojaId, p_funcionario: funcionario, p_turno: turno || null });
  if (error) redirect(base + "?erro=" + encodeURIComponent("Não foi possível guardar o turno."));
  revalidatePath(base);
  redirect(base + "?ok=turno");
}
