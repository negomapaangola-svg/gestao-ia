import { cn } from "@/lib/utils";

export function Badge({ alerta, className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { alerta?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
        alerta ? "border-vermelho text-vermelho" : "border-cinza bg-cinza text-carvao",
        className,
      )}
      {...props}
    />
  );
}
