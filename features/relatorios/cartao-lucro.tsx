import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { barraLucro, estadoLucro, iconeLucro, rotuloLucro } from "./apresentacao";

// O Card que usa a barra tem de ser relative e overflow-hidden.
export function BarraLucro({ lucro }: { lucro: number }) {
  return <span aria-hidden data-estado={estadoLucro(lucro)} className={cn("absolute inset-y-0 left-0 w-1", barraLucro(lucro))} />;
}

// Estado do lucro com palavra e icone: a cor da barra nunca e o unico sinal.
export function SinalLucro({ lucro, className }: { lucro: number; className?: string }) {
  const icone = iconeLucro(lucro);
  const Icone = icone === "cima" ? ArrowUp : icone === "baixo" ? ArrowDown : Minus;
  return (
    <p className={cn("flex items-center gap-1 text-sm font-medium", lucro < 0 ? "text-vermelho" : "text-carvao", className)}>
      <Icone size={16} strokeWidth={1.8} aria-hidden />
      {rotuloLucro(lucro)}
    </p>
  );
}
