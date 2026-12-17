"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Estado } from "@/app/(auth)/actions";

export async function criarLoja(_prev: Estado, fd: FormData): Promise<Estado> {
  const nome = String(fd.get("nome") ?? "").trim();
  if (nome.length < 2 || nome.length > 120) return { erro: "Escreve o nome da loja (2 a 120 letras)." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("lojas").insert({ nome });
  if (error) return { erro: "Não foi possível criar a loja." };
  revalidatePath("/", "layout");
  redirect("/");
}
