"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type Props = { aberto: boolean; aoFechar: () => void; titulo: string; children: ReactNode };

// Painel que sobe de baixo. Sempre montado: a entrada suave e a descida sao transicoes de CSS.
export function BottomSheet({ aberto, aoFechar, titulo, children }: Props) {
  const botao = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!aberto) return;
    botao.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
    };
    window.addEventListener("keydown", tecla);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tecla);
      document.body.style.overflow = antes;
    };
  }, [aberto, aoFechar]);
  return (
    <div className={`fixed inset-0 z-50 transition-[opacity,visibility] duration-300 motion-reduce:transition-none md:hidden ${aberto ? "visible opacity-100" : "invisible opacity-0"}`}>
      <button type="button" aria-hidden tabIndex={-1} onClick={aoFechar} className="absolute inset-0 bg-carvao/40" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        aria-hidden={!aberto}
        className={`absolute inset-x-0 bottom-0 mx-auto flex max-w-md flex-col gap-4 rounded-t-2xl bg-branco p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] transition-transform duration-300 ease-out motion-reduce:transition-none ${aberto ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-carvao">{titulo}</h2>
          <button ref={botao} type="button" onClick={aoFechar} aria-label={`Fechar ${titulo}`} className="flex size-11 items-center justify-center rounded-full border border-cinza text-carvao">
            <ChevronDown size={24} strokeWidth={1.8} aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
