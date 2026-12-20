import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui";
import { AlertBanner, EmptyState } from "@/components/ui/estados";
import { alertaUrgente, destinoAlerta, textoAlerta } from "./apresentacao";
import type { Alerta } from "./dados";

// ligar: cada linha leva ao ecra onde o alerta se resolve (so para quem pode agir: Dono e Armazem).
export function AlertasLista({ alertas, limite, compacto, ligar }: { alertas: Alerta[]; limite?: number; compacto?: boolean; ligar?: boolean }) {
  if (alertas.length === 0) {
    if (compacto) return <p className="text-sm text-carvao">Sem alertas.</p>;
    return <EmptyState icon="sucesso" title="Sem alertas" text="Tudo em ordem por agora." />;
  }
  const visiveis = limite ? alertas.slice(0, limite) : alertas;
  return (
    <div className="space-y-2 [&_.gia-alert-banner_svg]:size-5">
      {!compacto && visiveis.some((a) => alertaUrgente(a.tipo, a.valor)) && <AlertBanner message="Há alertas urgentes nesta lista." />}
      <ul className="divide-y divide-cinza">
        {visiveis.map((a) => {
          const texto = textoAlerta(a.tipo, a.valor);
          const conteudo = (
            <>
              <span className="text-sm text-carvao">{a.nome}</span>
              <span className="flex items-center gap-2">
                <Badge alerta={alertaUrgente(a.tipo, a.valor)}>{texto}</Badge>
                {ligar && <ChevronRight size={18} strokeWidth={1.8} aria-hidden className="text-carvao" />}
              </span>
            </>
          );
          return (
            <li key={`${a.tipo}-${a.produtoId}`}>
              {ligar ? (
                <Link href={destinoAlerta(a.tipo, a.produtoId)} aria-label={`Resolver: ${a.nome}, ${texto}`} className="flex min-h-12 items-center justify-between gap-3 py-2">
                  {conteudo}
                </Link>
              ) : (
                <div className="flex items-center justify-between gap-3 py-2">{conteudo}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
