"use client";
import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// Dados ja vem carregados do servidor: abrir/fechar so alterna o estado local (sem rede).
export function VerMais({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto((v) => !v)}
        className="flex min-h-12 w-full items-center justify-center gap-2 border-y border-cinza text-base font-medium text-carvao"
      >
        {aberto ? "Ver menos" : "Ver mais"}
        <ChevronDown size={20} strokeWidth={1.8} aria-hidden className={cn("transition-transform", aberto && "rotate-180")} />
      </button>
      <div id={id} hidden={!aberto} className="mt-3 space-y-3">
        {children}
      </div>
    </div>
  );
}
