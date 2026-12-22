"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GrupoMais, ItemNav } from "@/lib/modulos";
import { BottomSheet } from "./bottom-sheet";
import { ICONES_NAV } from "./icones-nav";

type Props = { barra: ItemNav[]; mais: GrupoMais[]; pontos: string[]; rodape: ReactNode };

function Ponto({ visivel }: { visivel: boolean }) {
  if (!visivel) return null;
  return (
    <>
      <span aria-hidden className="absolute right-[calc(50%-18px)] top-2 size-2 rounded-full bg-vermelho md:static md:ml-auto" />
      <span className="sr-only">com alertas</span>
    </>
  );
}

export function BarraNavegacao({ barra, mais, pontos, rodape }: Props) {
  const caminho = usePathname();
  const [maisAberto, setMaisAberto] = useState(false);
  const fechar = useCallback(() => setMaisAberto(false), []);
  useEffect(() => {
    setMaisAberto(false);
  }, [caminho]);

  const hrefsMais = mais.flatMap((g) => g.itens.map((i) => i.href));
  const noItem = (h: string) => (h === "/" ? caminho === "/" : caminho === h || caminho.startsWith(h + "/"));
  const ativoBarra = (i: ItemNav) => (i.href === "/mais" ? maisAberto || caminho === "/mais" || hrefsMais.some(noItem) : noItem(i.href));
  const itemBarra = (ativo: boolean) => cn("relative flex h-full w-full min-w-16 flex-col items-center justify-center gap-1 text-xs", ativo ? "font-semibold text-verde" : "text-carvao");

  const linha = "relative flex min-h-12 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm";
  return (
    <>
      <nav
        aria-label="Principal"
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-cinza bg-branco pb-[env(safe-area-inset-bottom)] transition-[opacity,visibility] duration-200 motion-reduce:transition-none md:hidden",
          maisAberto ? "invisible opacity-0" : "visible opacity-100",
        )}
      >
        <ul className="mx-auto flex h-16 max-w-md items-stretch justify-around">
          {barra.map((i) => {
            const Icone = ICONES_NAV[i.icone];
            const ativo = ativoBarra(i);
            const interior = (
              <>
                {ativo ? <span aria-hidden className="absolute inset-x-4 top-0 h-0.5 rounded-b bg-verde" /> : null}
                <Icone size={22} strokeWidth={ativo ? 2.4 : 1.8} aria-hidden />
                {i.titulo}
                <Ponto visivel={pontos.includes(i.href)} />
              </>
            );
            return (
              <li key={i.href} className="flex-1">
                {i.href === "/mais" ? (
                  <button type="button" aria-haspopup="dialog" aria-expanded={maisAberto} onClick={() => setMaisAberto(true)} className={itemBarra(ativo)}>
                    {interior}
                  </button>
                ) : (
                  <Link href={i.href} aria-current={ativo ? "page" : undefined} className={itemBarra(ativo)}>
                    {interior}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <BottomSheet aberto={maisAberto} aoFechar={fechar} titulo="Mais">
        {mais.map((g) => (
          <section key={g.titulo} aria-labelledby={`folha-${g.titulo}`} className="flex flex-col gap-2">
            <h3 id={`folha-${g.titulo}`} className="text-sm font-semibold text-carvao">{g.titulo}</h3>
            {g.itens.map((i) => {
              const Icone = ICONES_NAV[i.icone];
              return (
                <Link key={i.href} href={i.href} onClick={fechar} className="flex min-h-12 items-center justify-between rounded-[var(--radius-md)] border border-cinza px-3 text-carvao">
                  <span className="flex items-center gap-3">
                    <Icone size={22} strokeWidth={1.8} aria-hidden />
                    {i.titulo}
                  </span>
                  <ChevronRight size={20} aria-hidden />
                </Link>
              );
            })}
          </section>
        ))}
        {rodape}
      </BottomSheet>

      <nav aria-label="Menu lateral" className="fixed bottom-0 left-0 top-14 z-40 hidden w-60 flex-col overflow-y-auto border-r border-cinza bg-branco p-3 md:flex">
        <ul className="flex flex-col gap-1">
          {barra
            .filter((i) => i.href !== "/mais")
            .map((i) => {
              const Icone = ICONES_NAV[i.icone];
              const ativo = noItem(i.href);
              return (
                <li key={i.href}>
                  <Link href={i.href} aria-current={ativo ? "page" : undefined} className={cn(linha, ativo ? "bg-bege font-semibold text-verde" : "text-carvao")}>
                    <Icone size={22} strokeWidth={ativo ? 2.4 : 1.8} aria-hidden />
                    {i.titulo}
                    <Ponto visivel={pontos.includes(i.href)} />
                  </Link>
                </li>
              );
            })}
        </ul>
        {mais.map((g) => (
          <section key={g.titulo} aria-label={g.titulo} className="mt-4">
            <h2 className="px-3 pb-1 text-xs font-semibold text-carvao">{g.titulo}</h2>
            <ul className="flex flex-col gap-1">
              {g.itens.map((i) => {
                const Icone = ICONES_NAV[i.icone];
                const ativo = noItem(i.href);
                return (
                  <li key={i.href}>
                    <Link href={i.href} aria-current={ativo ? "page" : undefined} className={cn(linha, ativo ? "bg-bege font-semibold text-verde" : "text-carvao")}>
                      <Icone size={22} strokeWidth={ativo ? 2.4 : 1.8} aria-hidden />
                      {i.titulo}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <div className="mt-auto pt-4">{rodape}</div>
      </nav>
    </>
  );
}
