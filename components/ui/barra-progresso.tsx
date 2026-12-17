import { Valor } from "./valor";

type Props = { pago: number; total: number };

export function BarraProgresso({ pago, total }: Props) {
  const falta = Math.max(total - pago, 0);
  const pct = total > 0 ? Math.min((pago / total) * 100, 100) : 0;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-vermelho">
        <div className="h-full bg-verde" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2">
          Pago <Valor valor={pago} tamanho="sm" />
        </span>
        <span className="flex items-center gap-2 text-vermelho">
          Falta <Valor valor={falta} tamanho="sm" className="text-carvao" />
        </span>
      </div>
    </div>
  );
}
