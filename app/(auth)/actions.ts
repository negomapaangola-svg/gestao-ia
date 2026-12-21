"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { chamarRpc } from "@/lib/funcionarios-rpc";

export type Estado = { erro?: string; ok?: boolean } | undefined;

export async function entrar(_prev: Estado, fd: FormData): Promise<Estado> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { erro: "Preenche o email e a palavra-passe." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { erro: "Email ou palavra-passe errados." };
  revalidatePath("/", "layout");
  const { data: bloqueio } = await chamarRpc(supabase, "dados_acesso_bloqueado");
  if (Array.isArray(bloqueio) && bloqueio.length > 0) redirect("/acesso-suspenso");
  redirect("/");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
