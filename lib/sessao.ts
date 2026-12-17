import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Papel } from "@/lib/modulos";

export type Contexto = { userId: string; email: string; lojaId: string; lojaNome: string; papel: Papel };

type Linha = { loja_id: string; papel: Papel; lojas: { nome: string } | { nome: string }[] | null };

export async function getContexto(): Promise<Contexto | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("membros")
    .select("loja_id, papel, lojas(nome)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  const linha = data as unknown as Linha;
  const loja = Array.isArray(linha.lojas) ? linha.lojas[0] : linha.lojas;
  return {
    userId: user.id,
    email: user.email ?? "",
    lojaId: linha.loja_id,
    lojaNome: loja?.nome ?? "",
    papel: linha.papel,
  };
}

export async function exigirContexto(papeis?: Papel[]): Promise<Contexto> {
  const ctx = await getContexto();
  if (!ctx) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    redirect(user ? "/loja/nova" : "/login");
  }
  if (papeis && !papeis.includes(ctx.papel)) redirect("/");
  return ctx;
}
