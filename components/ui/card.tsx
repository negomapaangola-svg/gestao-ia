import { cn } from "@/lib/utils";

export function Card({ secundario, className, ...props }: React.HTMLAttributes<HTMLDivElement> & { secundario?: boolean }) {
  return (
    <div
      className={cn("rounded-[var(--radius-lg)] border border-cinza p-4 shadow-[var(--shadow-xs)]", secundario ? "bg-bege" : "bg-[var(--color-surface)]", className)}
      {...props}
    />
  );
}
