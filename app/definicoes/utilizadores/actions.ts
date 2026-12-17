"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getContexto } from "@/lib/sessao";
import type { Estado } from "@/app/(auth)/actions";

async function contextoDono() {
  const ctx = await getContexto();
  return ctx && ctx.papel === "dono" ? ctx : null;
}

export async function adicionarUtilizador(_prev: Estado, fd: FormData): Promise<Estado> {
  const ctx = await contextoDono();
  if (!ctx) return { erro: "Sem permissão." };
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const papel = String(fd.get("papel") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { erro: "Email inválido." };
  if (password.length < 8) return { erro: "A palavra-passe precisa de 8 caracteres ou mais." };
  if (papel !== "caixa" && papel !== "armazem") return { erro: "Escolhe o papel." };

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) return { erro: "Não foi possível criar. O email pode já estar registado." };

  const supabase = await createClient();
  const { error: erroMembro } = await supabase
    .from("membros")
    .insert({ loja_id: ctx.lojaId, user_id: data.user.id, papel });
  if (erroMembro) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { erro: "Não foi possível adicionar o utilizador." };
  }
  revalidatePath("/definicoes/utilizadores");
  return { ok: true };
}

export async function removerUtilizador(userId: string): Promise<void> {
  const ctx = await contextoDono();
  if (!ctx || userId === ctx.userId) return;
  const supabase = await createClient();
  const { error } = await supabase.from("membros").delete().eq("loja_id", ctx.lojaId).eq("user_id", userId);
  if (error) return;
  const admin = createAdminClient();
  const { count } = await admin.from("membros").select("user_id", { count: "exact", head: true }).eq("user_id", userId);
  if (!count) await admin.auth.admin.deleteUser(userId);
  revalidatePath("/definicoes/utilizadores");
}
