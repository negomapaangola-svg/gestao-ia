"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";

const BASE = "/definicoes/turnos";
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function falhar(msg: string): never {
  redirect(BASE + "?erro=" + encodeURIComponent(msg));
}

export async function guardarTurno(formData: FormData) {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "").trim();
  const nome = String(formData.get("nome") ?? "").trim();
  const inicio = String(formData.get("inicio") ?? "").trim();
  const fim = String(formData.get("fim") ?? "").trim();
  if (nome.length < 1 || nome.length > 60) falhar("Nome do turno: 1 a 60 caracteres");
  if (!HORA.test(inicio) || !HORA.test(fim)) falhar("Horas: use o formato HH:MM");
  if (inicio === fim) falhar("O fim do turno não pode ser igual ao início");
  const ativo = id ? formData.get("ativo") === "on" : true;
  const { error } = await supabase.rpc("guardar_turno", {
    p_loja: ctx.lojaId,
    p_id: id || null,
    p_nome: nome,
    p_inicio: inicio,
    p_fim: fim,
    p_ativo: ativo,
  });
  if (error) falhar(error.code === "23505" ? "Já existe um turno com esse nome" : error.message);
  revalidatePath(BASE);
  redirect(BASE + "?ok=1");
}

export async function guardarTolerancia(formData: FormData) {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const texto = String(formData.get("tolerancia") ?? "").trim();
  const minutos = /^\d{1,3}$/.test(texto) ? Number(texto) : NaN;
  if (!(minutos >= 0 && minutos <= 120)) falhar("Tolerância: valor inteiro entre 0 e 120 minutos");
  const { error } = await supabase.rpc("guardar_tolerancia", { p_loja: ctx.lojaId, p_minutos: minutos });
  if (error) falhar(error.message);
  revalidatePath(BASE);
  redirect(BASE + "?ok=1");
}
