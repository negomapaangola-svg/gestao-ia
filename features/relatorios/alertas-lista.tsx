import { Badge } from "@/components/ui";
import { AlertBanner, EmptyState } from "@/components/ui/estados";
import { alertaUrgente, textoAlerta } from "./apresentacao";
import type { Alerta } from "./dados";

export function AlertasLista({ alertas, limite, compacto }: { alertas: Alerta[]; limite?: number; compacto?: boolean }) {
  if (alertas.length === 0) {
    if (compacto) return <p className="text-sm text-carvao">Sem alertas.</p>;
    return <EmptyState icon="sucesso" title="Sem alertas" text="Tudo em ordem por agora." />;
  }
  const visiveis = limite ? alertas.slice(0, limite) : alertas;
  return (
    <div className="space-y-2 [&_.gia-alert-banner_svg]:size-5">
      {!compacto && visiveis.some((a) => alertaUrgente(a.tipo, a.valor)) && <AlertBanner message="Há alertas urgentes nesta lista." />}
      <ul className="divide-y divide-cinza">
        {visiveis.map((a) => (
          <li key={`${a.tipo}-${a.produtoId}`} className="flex items-center justify-between gap-3 py-2">
            <span className="text-sm text-carvao">{a.nome}</span>
            <Badge alerta={alertaUrgente(a.tipo, a.valor)}>{textoAlerta(a.tipo, a.valor)}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
