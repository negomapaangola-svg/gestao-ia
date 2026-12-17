"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingCart, Package, Users, Wallet, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Modulo } from "@/lib/modulos";

const ICONES = { inicio: Home, vendas: ShoppingCart, mercadorias: Package, clientes: Users, caixa: Wallet, mais: Menu };

export function BarraNavegacao({ modulos }: { modulos: Modulo[] }) {
  const caminho = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-cinza bg-bege">
      <ul className="mx-auto flex h-16 max-w-md items-stretch justify-around">
        {modulos.map((m) => {
          const Icone = ICONES[m.icone];
          const ativo = m.href === "/" ? caminho === "/" : caminho.startsWith(m.href);
          return (
            <li key={m.href} className="flex-1">
              <Link
                href={m.href}
                className={cn("flex h-full flex-col items-center justify-center gap-1 text-xs", ativo ? "text-verde" : "text-carvao")}
              >
                <Icone size={22} strokeWidth={ativo ? 2.4 : 1.8} />
                {m.titulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
