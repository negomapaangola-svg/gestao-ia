"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";

function mensagem(code: string | undefined, texto: string): string {
  if (code === "23505") return "A entrada deste turno já está marcada.";
  if (code === "42501") return "Esta conta não tem ficha de funcionário ativa nesta loja.";
  if (texto.includes("Sem turno")) return "Ainda não tens turno atribuído. Fala com o Dono.";
  if (texto.includes("inativo")) return "O teu turno está desativado. Fala com o Dono.";
  return "Não foi possível marcar a entrada. Tenta de novo.";
}

export async function marcarEntrada() {
  const ctx = await exigirContexto();
  const supabase = await createClient();
  const { error } = await supabase.rpc("marcar_entrada", { p_loja: ctx.lojaId });
  if (error) redirect("/entrada?erro=" + encodeURIComponent(mensagem(error.code, error.message)));
  revalidatePath("/entrada");
  redirect("/entrada?ok=1");
}

// «Agora não»: adia o ecra de entrada por 2 horas neste dispositivo; nao regista nada.
export async function adiarEntrada() {
  await exigirContexto();
  (await cookies()).set("entrada_adiada", "1", {
    maxAge: 7200,
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/");
}
