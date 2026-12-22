export type EventoTurno = {
  id: string;
  acao: string;
  antes: Record<string, unknown> | null;
  depois: Record<string, unknown> | null;
  feito_por_nome: string | null;
  feito_em: string;
};

const s = (v: unknown) => String(v ?? "");
const hm = (v: unknown) => s(v).slice(0, 5);

export function descreverEvento(e: EventoTurno): string {
  const a = e.antes ?? {};
  const d = e.depois ?? {};
  if (e.acao === "tolerancia") return `Tolerância de ${s(a.tolerancia_min ?? 0)} para ${s(d.tolerancia_min ?? 0)} min`;
  const nome = s(d.nome ?? a.nome);
  if (!e.antes) return `Turno ${nome} criado: ${hm(d.hora_inicio)} às ${hm(d.hora_fim)}`;
  const partes: string[] = [];
  if (a.nome !== d.nome) partes.push(`nome de ${s(a.nome)} para ${s(d.nome)}`);
  if (a.hora_inicio !== d.hora_inicio) partes.push(`início de ${hm(a.hora_inicio)} para ${hm(d.hora_inicio)}`);
  if (a.hora_fim !== d.hora_fim) partes.push(`fim de ${hm(a.hora_fim)} para ${hm(d.hora_fim)}`);
  if (a.ativo !== d.ativo) partes.push(d.ativo ? "reativado" : "desativado");
  return `Turno ${nome}: ${partes.join("; ")}`;
}

export function formatarQuando(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    timeZone: "Africa/Luanda",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
