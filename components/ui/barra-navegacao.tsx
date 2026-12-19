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
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-cinza bg-branco pb-[env(safe-area-inset-bottom)] md:bottom-0 md:left-0 md:right-auto md:top-14 md:w-60 md:border-r md:border-t-0 md:pb-0"
    >
      <ul className="mx-auto flex h-16 max-w-md items-stretch justify-around md:h-auto md:max-w-none md:flex-col md:justify-start md:gap-1 md:p-3">
        {modulos.map((m) => {
          const Icone = ICONES[m.icone];
          const ativo = m.href === "/" ? caminho === "/" : caminho.startsWith(m.href);
          return (
            <li key={m.href} className="flex-1 md:flex-none">
              <Link
                href={m.href}
                aria-current={ativo ? "page" : undefined}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-1 text-xs md:h-12 md:flex-row md:justify-start md:gap-3 md:rounded-[var(--radius-md)] md:px-3 md:text-sm",
                  ativo ? "font-semibold text-verde md:bg-bege" : "text-carvao",
                )}
              >
                {ativo ? <span aria-hidden className="absolute inset-x-4 top-0 h-0.5 rounded-b bg-verde md:inset-x-auto md:inset-y-2 md:left-0 md:h-auto md:w-0.5 md:rounded-r" /> : null}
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
