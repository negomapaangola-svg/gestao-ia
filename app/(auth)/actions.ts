"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { chamarRpc } from "@/lib/funcionarios-rpc";

export type Estado = { erro?: string; ok?: boolean } | undefined;

function ler(fd: FormData) {
  return {
    email: String(fd.get("email") ?? "").trim().toLowerCase(),
    password: String(fd.get("password") ?? ""),
  };
}

export async function entrar(_prev: Estado, fd: FormData): Promise<Estado> {
  const { email, password } = ler(fd);
  if (!email || !password) return { erro: "Preenche o email e a palavra-passe." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { erro: "Email ou palavra-passe errados." };
  revalidatePath("/", "layout");
  const { data: bloqueio } = await chamarRpc(supabase, "dados_acesso_bloqueado");
  if (Array.isArray(bloqueio) && bloqueio.length > 0) redirect("/acesso-suspenso");
  redirect("/");
}

export async function registar(_prev: Estado, fd: FormData): Promise<Estado> {
  const { email, password } = ler(fd);
  if (!/^\S+@\S+\.\S+$/.test(email)) return { erro: "Email inválido." };
  if (password.length < 8) return { erro: "A palavra-passe precisa de 8 caracteres ou mais." };
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return { erro: "Não foi possível criar a conta. O email pode já estar registado." };
  const supabase = await createClient();
  const { error: erroEntrada } = await supabase.auth.signInWithPassword({ email, password });
  if (erroEntrada) return { erro: "Conta criada. Entra com o teu email." };
  revalidatePath("/", "layout");
  redirect("/loja/nova");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
