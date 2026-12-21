"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { chamarRpc } from "@/lib/funcionarios-rpc";
import { avaliarSenha } from "@/lib/seguranca/senha";
import type { Estado } from "@/app/(auth)/actions";

export async function trocarPalavraPasse(_prev: Estado, fd: FormData): Promise<Estado> {
  const nova = String(fd.get("nova") ?? "");
  const repetir = String(fd.get("repetir") ?? "");
  const avaliacao = avaliarSenha(nova);
  if (!avaliacao.valida) return { erro: avaliacao.erro ?? "Palavra-passe inválida." };
  if (nova !== repetir) return { erro: "As palavras-passe não coincidem." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) return { erro: "Não foi possível trocar. Escolhe uma palavra-passe diferente da provisória." };
  const { error: erroMarca } = await chamarRpc(supabase, "concluir_troca_palavra_passe");
  if (erroMarca) return { erro: "Palavra-passe trocada, mas não foi possível concluir. Tenta outra vez." };
  redirect("/");
}
