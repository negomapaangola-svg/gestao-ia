import { cn } from "@/lib/utils";

// Marcador de cor das metricas: o mesmo codigo nos graficos, na Visao e na legenda.
// Vendas verde, Lucro cor do texto, Despesas vermelho. Os valores em dinheiro ficam sempre na cor do texto.
export type CorMetrica = "vendas" | "lucro" | "despesas";

export function Marcador({ cor }: { cor: CorMetrica }) {
  return (
    <span
      aria-hidden
      className={cn("mr-2 inline-block size-2 shrink-0 rounded-full", cor === "vendas" ? "bg-verde" : cor === "despesas" ? "bg-vermelho" : "bg-carvao")}
    />
  );
}
