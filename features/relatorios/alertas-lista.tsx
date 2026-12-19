import { Badge } from "@/components/ui";
import { EmptyState } from "@/components/ui/estados";
import { alertaUrgente, textoAlerta } from "./apresentacao";
import type { Alerta } from "./dados";

export function AlertasLista({ alertas, limite }: { alertas: Alerta[]; limite?: number }) {
  if (alertas.length === 0) return <EmptyState icon="sucesso" title="Sem alertas" text="Tudo em ordem por agora." />;
  const visiveis = limite ? alertas.slice(0, limite) : alertas;
  return (
    <ul className="divide-y divide-cinza">
      {visiveis.map((a) => (
        <li key={`${a.tipo}-${a.produtoId}`} className="flex items-center justify-between gap-3 py-2">
          <span className="text-sm text-carvao">{a.nome}</span>
          <Badge alerta={alertaUrgente(a.tipo, a.valor)}>{textoAlerta(a.tipo, a.valor)}</Badge>
        </li>
      ))}
    </ul>
  );
}
