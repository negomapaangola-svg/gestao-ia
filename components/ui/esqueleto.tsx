import { cn } from "@/lib/utils";

export function Esqueleto({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-2xl bg-cinza", className)} />;
}
