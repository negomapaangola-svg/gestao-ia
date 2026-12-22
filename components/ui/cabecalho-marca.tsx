import Image from "next/image";
import Link from "next/link";
import type { ItemNav } from "@/lib/modulos";
import { ICONES_NAV } from "./icones-nav";

export function CabecalhoMarca({ canto }: { canto?: ItemNav | null }) {
  const Icone = canto ? ICONES_NAV[canto.icone] : null;
  return (
    <header className="sticky top-0 z-30 border-b border-cinza bg-bege">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 md:max-w-none">
        <Link href="/" aria-label="Gestão IA — início" className="flex items-center gap-2">
          <Image src="/icon.svg" alt="" width={28} height={28} unoptimized priority />
          <span className="font-titulo text-base font-semibold text-carvao">Gestão IA</span>
        </Link>
        {canto && Icone ? (
          <Link href={canto.href} aria-label={canto.titulo} className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[var(--radius-md)] px-2 text-carvao">
            <Icone size={24} strokeWidth={1.8} aria-hidden />
            <span aria-hidden className="hidden text-sm md:inline">{canto.titulo}</span>
          </Link>
        ) : null}
      </div>
    </header>
  );
}
