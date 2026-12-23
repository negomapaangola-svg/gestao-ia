"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getContexto } from "@/lib/sessao";
import { chamarRpc, type EstadoCriar } from "@/lib/funcionarios-rpc";
import { avaliarSenha } from "@/lib/seguranca/senha";
import { lerCentimos } from "@/lib/valores";
import type { Estado } from "@/app/(auth)/actions";

const PERIODOS = ["diario", "semanal", "mensal"];
const ESTADOS = ["ativo", "suspenso", "desligado"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function contextoDono() {
  const ctx = await getContexto();
  return ctx && ctx.papel === "dono" ? ctx : null;
}

function ler(fd: FormData, campo: string): string {
  return String(fd.get(campo) ?? "").trim();
}

// Turno de entrada: o formulario so envia turno_id quando o campo existe (o Dono nao o tem). Vazio = sem turno.
async function guardarTurnoFuncionario(supabase: Awaited<ReturnType<typeof createClient>>, lojaId: string, id: string, fd: FormData): Promise<boolean> {
  if (!fd.has("turno_id")) return true;
  const turno = ler(fd, "turno_id");
  if (turno && !UUID.test(turno)) return false;
  const { error } = await supabase.rpc("atribuir_turno", { p_loja: lojaId, p_funcionario: id, p_turno: turno || null });
  return !error;
}

// Salario em Kz lido pelo modulo partilhado: "5.000", "5 000" e "5000,50" sao aceites; ponto decimal e recusado.
function lerSalario(fd: FormData) {
  const texto = ler(fd, "salario");
  const periodo = ler(fd, "periodo") || "mensal";
  const usado = ler(fd, "usado") || periodo;
  const dias = Number(ler(fd, "dias") || "5");
  const leitura = texto === "" ? null : lerCentimos(texto);
  const valor = leitura && leitura.ok ? leitura.valor / 100 : null;
  const erroValor = leitura && !leitura.ok ? leitura.erro : null;
  const valido =
    erroValor === null &&
    PERIODOS.includes(periodo) &&
    PERIODOS.includes(usado) &&
    Number.isInteger(dias) &&
    dias >= 1 &&
    dias <= 7;
  return { valor, periodo, usado, dias, valido, erro: erroValor ?? "Salário inválido." };
}

export async function adicionarUtilizador(_prev: EstadoCriar, fd: FormData): Promise<EstadoCriar> {
  const ctx = await contextoDono();
  if (!ctx) return { erro: "Sem permissão." };
  const nome = ler(fd, "nome");
  const email = ler(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const papel = ler(fd, "papel");
  const temAcesso = ler(fd, "acesso") !== "nao";
  const turnoId = ler(fd, "turno_id");
  const inicio = ler(fd, "inicio");
  const sal = lerSalario(fd);
  if (nome.length < 1 || nome.length > 120) return { erro: "Escreve o nome." };
  if (papel !== "caixa" && papel !== "armazem") return { erro: "Escolhe o papel." };
  if (turnoId && !UUID.test(turnoId)) return { erro: "Turno inválido." };
  if (!sal.valido) return { erro: sal.erro };
  if (inicio && !/^\d{4}-\d{2}-\d{2}$/.test(inicio)) return { erro: "Data de início inválida." };

  const admin = createAdminClient();
  let userId: string | null = null;
  if (temAcesso) {
    if (!/^\S+@\S+\.\S+$/.test(email)) return { erro: "Email inválido." };
    const avaliacao = avaliarSenha(password);
    if (!avaliacao.valida) return { erro: avaliacao.erro ?? "Palavra-passe inválida." };
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) return { erro: "Não foi possível criar. O email pode já estar registado." };
    userId = data.user.id;
  }
  const supabase = await createClient();
  const { data: novoId, error } = await chamarRpc(supabase, "registar_funcionario", {
    p_loja: ctx.lojaId,
    p_user: userId,
    p_nome: nome,
    p_telefone: ler(fd, "telefone") || null,
    p_funcao: ler(fd, "funcao") || null,
    p_papel: papel,
    p_inicio: inicio || null,
    p_salario: sal.valor ?? 0,
    p_turno: "dia_todo",
    p_tem_acesso: temAcesso,
  });
  if (error || typeof novoId !== "string") {
    if (userId) await admin.auth.admin.deleteUser(userId);
    return { erro: "Não foi possível adicionar o funcionário." };
  }
  const { error: erroSalario } = await chamarRpc(supabase, "definir_salario", {
    p_loja: ctx.lojaId,
    p_id: novoId,
    p_valor: sal.valor ?? 0,
    p_periodo: sal.periodo,
    p_usado: sal.usado,
    p_dias: sal.dias,
  });
  const turnoOk = await guardarTurnoFuncionario(supabase, ctx.lojaId, novoId, fd);
  revalidatePath("/definicoes/utilizadores");
  if (erroSalario) return { erro: "Funcionário criado, mas o salário não ficou guardado. Abre Editar para o definir." };
  if (!turnoOk) return { erro: "Funcionário criado, mas o turno não ficou guardado. Abre Editar para o definir." };
  return { ok: true, id: novoId };
}

export async function alterarEstadoFuncionario(id: string, _prev: Estado, fd: FormData): Promise<Estado> {
  const ctx = await contextoDono();
  if (!ctx) return { erro: "Sem permissão." };
  const estado = ler(fd, "estado");
  const motivo = ler(fd, "motivo");
  if (!ESTADOS.includes(estado)) return { erro: "Estado inválido." };
  if (estado !== "ativo" && (motivo.length < 3 || motivo.length > 500)) return { erro: "Escreve o motivo (entre 3 e 500 letras)." };
  const supabase = await createClient();

  let restaurar: (() => Promise<void>) | null = null;
  if (estado === "desligado") {
    const { data: alvo } = await supabase.from("funcionarios").select("user_id, papel").eq("id", id).eq("loja_id", ctx.lojaId).maybeSingle();
    const linha = alvo as { user_id: string | null; papel: string } | null;
    if (!linha) return { erro: "Funcionário não encontrado." };
    if (linha.papel === "dono") return { erro: "O Dono não pode ser bloqueado." };
    const userId = linha.user_id;
    if (userId) {
      const admin = createAdminClient();
      const { data: atual } = await admin.auth.admin.getUserById(userId);
      const antigo = atual?.user?.email ?? null;
      const { error: erroEmail } = await admin.auth.admin.updateUserById(userId, { email: `bloqueado-${id}@bloqueado.invalid`, email_confirm: true });
      if (erroEmail) return { erro: "Não foi possível libertar o email. Tenta outra vez." };
      if (antigo) {
        restaurar = async () => {
          await admin.auth.admin.updateUserById(userId, { email: antigo, email_confirm: true });
        };
      }
    }
  }

  const { error } = await chamarRpc(supabase, "alterar_estado_funcionario", {
    p_loja: ctx.lojaId,
    p_id: id,
    p_estado: estado,
    p_motivo: estado === "ativo" ? null : motivo,
  });
  if (error) {
    if (restaurar) await restaurar();
    return { erro: "Não foi possível alterar o estado." };
  }
  revalidatePath("/definicoes/utilizadores");
  revalidatePath(`/definicoes/utilizadores/${id}`);
  return { ok: true };
}

export async function editarFuncionario(id: string, _prev: Estado, fd: FormData): Promise<Estado> {
  const ctx = await contextoDono();
  if (!ctx) return { erro: "Sem permissão." };
  const nome = ler(fd, "nome");
  const turnoId = ler(fd, "turno_id");
  const sal = lerSalario(fd);
  if (nome.length < 1 || nome.length > 120) return { erro: "Escreve o nome." };
  if (turnoId && !UUID.test(turnoId)) return { erro: "Turno inválido." };
  if (!sal.valido) return { erro: sal.erro };
  const supabase = await createClient();
  const { error } = await chamarRpc(supabase, "editar_funcionario", {
    p_loja: ctx.lojaId,
    p_id: id,
    p_nome: nome,
    p_telefone: ler(fd, "telefone") || null,
    p_funcao: ler(fd, "funcao") || null,
    p_papel: ler(fd, "papel") || null,
    p_inicio: ler(fd, "inicio") || null,
    p_salario: sal.valor,
    p_turno: null,
  });
  if (error) return { erro: "Não foi possível guardar." };
  let erroSalario = false;
  if (sal.valor !== null) {
    const { error: erroDefinir } = await chamarRpc(supabase, "definir_salario", {
      p_loja: ctx.lojaId,
      p_id: id,
      p_valor: sal.valor,
      p_periodo: sal.periodo,
      p_usado: sal.usado,
      p_dias: sal.dias,
    });
    erroSalario = Boolean(erroDefinir);
  }
  const turnoOk = await guardarTurnoFuncionario(supabase, ctx.lojaId, id, fd);
  revalidatePath("/definicoes/utilizadores");
  revalidatePath(`/definicoes/utilizadores/${id}`);
  if (erroSalario) return { erro: "Dados guardados, mas o salário não ficou guardado." };
  if (!turnoOk) return { erro: "Dados guardados, mas o turno não ficou guardado." };
  return { ok: true };
}
