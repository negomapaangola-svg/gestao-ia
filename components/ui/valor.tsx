import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = { valor: number | string; tamanho?: "sm" | "md" | "lg"; className?: string };

export function Valor({ valor, tamanho = "md", className }: Props) {
  return (
    <span
      className={cn(
        "font-semibold tabular-nums text-carvao",
        tamanho === "sm" && "text-sm",
        tamanho === "md" && "text-base",
        tamanho === "lg" && "text-3xl",
        className,
      )}
    >
      {formatarKz(valor)}
    </span>
  );
}
