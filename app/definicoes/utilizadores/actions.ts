"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getContexto } from "@/lib/sessao";
import { chamarRpc } from "@/lib/funcionarios-rpc";
import type { Estado } from "@/app/(auth)/actions";

const BLOQUEIO = "876000h";
const TURNOS = ["manha", "tarde", "dia_todo"];

async function contextoDono() {
  const ctx = await getContexto();
  return ctx && ctx.papel === "dono" ? ctx : null;
}

function ler(fd: FormData, campo: string): string {
  return String(fd.get(campo) ?? "").trim();
}

export async function adicionarUtilizador(_prev: Estado, fd: FormData): Promise<Estado> {
  const ctx = await contextoDono();
  if (!ctx) return { erro: "Sem permissão." };
  const nome = ler(fd, "nome");
  const email = ler(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const papel = ler(fd, "papel");
  const temAcesso = ler(fd, "acesso") !== "nao";
  const turno = ler(fd, "turno") || "dia_todo";
  const inicio = ler(fd, "inicio");
  const salario = Number((ler(fd, "salario") || "0").replace(",", "."));
  if (nome.length < 1 || nome.length > 120) return { erro: "Escreve o nome." };
  if (papel !== "caixa" && papel !== "armazem") return { erro: "Escolhe o papel." };
  if (!TURNOS.includes(turno)) return { erro: "Turno inválido." };
  if (!Number.isFinite(salario) || salario < 0) return { erro: "Salário inválido." };
  if (inicio && !/^\d{4}-\d{2}-\d{2}$/.test(inicio)) return { erro: "Data de início inválida." };

  const admin = createAdminClient();
  let userId: string | null = null;
  if (temAcesso) {
    if (!/^\S+@\S+\.\S+$/.test(email)) return { erro: "Email inválido." };
    if (password.length < 8) return { erro: "A palavra-passe precisa de 8 caracteres ou mais." };
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) return { erro: "Não foi possível criar. O email pode já estar registado." };
    userId = data.user.id;
  }
  const supabase = await createClient();
  const { error } = await chamarRpc(supabase, "registar_funcionario", {
    p_loja: ctx.lojaId,
    p_user: userId,
    p_nome: nome,
    p_telefone: ler(fd, "telefone") || null,
    p_funcao: ler(fd, "funcao") || null,
    p_papel: papel,
    p_inicio: inicio || null,
    p_salario: salario,
    p_turno: turno,
    p_tem_acesso: temAcesso,
  });
  if (error) {
    if (userId) await admin.auth.admin.deleteUser(userId);
    return { erro: "Não foi possível adicionar o funcionário." };
  }
  revalidatePath("/definicoes/utilizadores");
  return { ok: true };
}

export async function alterarEstadoFuncionario(id: string, estado: string): Promise<void> {
  const ctx = await contextoDono();
  if (!ctx) return;
  const supabase = await createClient();
  const { data, error } = await chamarRpc(supabase, "alterar_estado_funcionario", { p_loja: ctx.lojaId, p_id: id, p_estado: estado });
  if (error) return;
  if (typeof data === "string") {
    const admin = createAdminClient();
    await admin.auth.admin.updateUserById(data, { ban_duration: estado === "ativo" ? "none" : BLOQUEIO });
  }
  revalidatePath("/definicoes/utilizadores");
}

export async function editarFuncionario(id: string, _prev: Estado, fd: FormData): Promise<Estado> {
  const ctx = await contextoDono();
  if (!ctx) return { erro: "Sem permissão." };
  const nome = ler(fd, "nome");
  const turno = ler(fd, "turno") || null;
  const salarioTxt = ler(fd, "salario").replace(",", ".");
  const salario = salarioTxt === "" ? null : Number(salarioTxt);
  if (nome.length < 1 || nome.length > 120) return { erro: "Escreve o nome." };
  if (turno && !TURNOS.includes(turno)) return { erro: "Turno inválido." };
  if (salario !== null && (!Number.isFinite(salario) || salario < 0)) return { erro: "Salário inválido." };
  const supabase = await createClient();
  const { error } = await chamarRpc(supabase, "editar_funcionario", {
    p_loja: ctx.lojaId,
    p_id: id,
    p_nome: nome,
    p_telefone: ler(fd, "telefone") || null,
    p_funcao: ler(fd, "funcao") || null,
    p_papel: ler(fd, "papel") || null,
    p_inicio: ler(fd, "inicio") || null,
    p_salario: salario,
    p_turno: turno,
  });
  if (error) return { erro: "Não foi possível guardar." };
  revalidatePath("/definicoes/utilizadores");
  return { ok: true };
}
