"use client";
import { useEffect, type ReactNode } from "react";

export type TomModal = "neutro" | "suspenso" | "bloqueado";

const COR: Record<TomModal, string> = {
  neutro: "bg-verde text-branco",
  suspenso: "bg-[#D4A017] text-carvao",
  bloqueado: "bg-vermelho text-branco",
};

type Props = {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  confirmar: string;
  tom?: TomModal;
  aEnviar?: boolean;
  aConfirmar: () => void;
  aCancelar: () => void;
};

export function ModalConfirmar({ aberto, titulo, children, confirmar, tom = "neutro", aEnviar = false, aConfirmar, aCancelar }: Props) {
  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => {
      if (e.key === "Escape") aCancelar();
    };
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto, aCancelar]);
  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-[opacity,visibility] duration-200 ${aberto ? "visible opacity-100" : "invisible opacity-0"}`}>
      <button type="button" aria-label="Fechar" tabIndex={-1} onClick={aCancelar} className="absolute inset-0 bg-carvao/40" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        className={`relative flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-branco p-5 transition-transform duration-200 ${aberto ? "scale-100" : "scale-95"}`}
      >
        <h2 id="modal-titulo" className="text-lg font-semibold">
          {titulo}
        </h2>
        <div className="flex flex-col gap-2 text-base">{children}</div>
        <button type="button" disabled={aEnviar} onClick={aConfirmar} className={`h-12 rounded-xl text-base font-semibold disabled:opacity-50 ${COR[tom]}`}>
          {confirmar}
        </button>
        <button type="button" onClick={aCancelar} className="h-12 rounded-xl border border-cinza text-base">
          Cancelar
        </button>
      </div>
    </div>
  );
}
