import type { ReactNode } from "react";

export type Tom = "neutro" | "dono" | "suspenso" | "bloqueado";

const TOM: Record<Tom, string> = {
  neutro: "border border-cinza text-carvao",
  dono: "bg-carvao text-branco",
  suspenso: "bg-[#D4A017] text-carvao",
  bloqueado: "bg-vermelho text-branco",
};

export const ROTULO_ESTADO: Record<string, string> = { ativo: "Ativo", suspenso: "Suspenso", desligado: "Bloqueado" };

export function tomEstado(estado: string): Tom {
  if (estado === "suspenso") return "suspenso";
  if (estado === "desligado") return "bloqueado";
  return "neutro";
}

export function Etiqueta({ tom = "neutro", children }: { tom?: Tom; children: ReactNode }) {
  return <span className={`inline-flex h-7 w-fit items-center rounded-full px-3 text-sm font-medium ${TOM[tom]}`}>{children}</span>;
}
