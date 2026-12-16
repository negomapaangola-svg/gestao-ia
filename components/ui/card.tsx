import { cn } from "@/lib/utils";

export function Card({ secundario, className, ...props }: React.HTMLAttributes<HTMLDivElement> & { secundario?: boolean }) {
  return (
    <div
      className={cn("rounded-2xl border border-cinza p-4", secundario ? "bg-cinza" : "bg-bege", className)}
      {...props}
    />
  );
}
