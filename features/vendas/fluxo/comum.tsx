"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Icon } from "@/design/components/fase2/Icon";

export const classeCampo = "h-12 w-full rounded-xl border border-cinza bg-branco px-4 text-base text-carvao outline-none focus:border-verde";

// Esconde a navegação inferior e o cabeçalho global enquanto o fluxo está montado.
export function EsconderNavegacao() {
  return <style>{'nav[aria-label="Principal"], header.sticky { display: none !important; }'}</style>;
}

export function CabecalhoFluxo({ passo, onVoltar }: { passo: 1 | 2 | 3 | 4; onVoltar: () => void }) {
  return (
    <div className="sticky top-0 z-30 border-b border-cinza bg-bege">
      <div className="mx-auto flex h-16 w-full max-w-md items-center gap-2 px-4 md:max-w-2xl">
        <button type="button" onClick={onVoltar} aria-label="Voltar" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cinza bg-branco text-carvao">
          <Icon name="voltar" width={22} height={22} />
        </button>
        <div className="flex flex-1 items-center justify-center gap-2">
          <Image src="/icon.svg" alt="" width={24} height={24} unoptimized priority />
          <span className="font-titulo text-base font-semibold text-carvao">Gestão IA</span>
        </div>
        <span className="w-14 whitespace-nowrap text-right text-sm text-carvao">{passo} de 4</span>
      </div>
      <div className="h-1 bg-cinza">
        <div className="h-full bg-verde" style={{ width: `${passo * 25}%` }} />
      </div>
    </div>
  );
}

export function RodapeFixo({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cinza bg-bege pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-4 py-3 md:max-w-2xl">{children}</div>
    </div>
  );
}

export function Folha({ titulo, onFechar, children }: { titulo: string; onFechar: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-carvao/40" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="flex max-h-[85vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-2xl bg-bege p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:max-w-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-carvao">{titulo}</h2>
          <button type="button" onClick={onFechar} aria-label="Fechar" className="flex h-12 w-12 items-center justify-center rounded-xl border border-cinza bg-branco text-carvao">
            <Icon name="fechar" width={22} height={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
