import Image from "next/image";
import Link from "next/link";

export function CabecalhoMarca() {
  return (
    <header className="sticky top-0 z-30 border-b border-cinza bg-bege">
      <div className="mx-auto flex h-14 max-w-3xl items-center px-4">
        <Link href="/" aria-label="Gestão IA — início" className="flex items-center gap-2">
          <Image src="/icon.svg" alt="" width={28} height={28} unoptimized priority />
          <span className="font-titulo text-base font-semibold text-carvao">Gestão IA</span>
        </Link>
      </div>
    </header>
  );
}
