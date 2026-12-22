import { exigirContexto } from "@/lib/sessao";
import { PAPEIS_ROTA } from "@/lib/modulos";
import { Card } from "@/components/ui/card";
import { AlertasLista } from "@/features/relatorios/alertas-lista";
import { AtualizarAuto } from "@/features/relatorios/atualizar-auto";
import { lerAlertas, type Alerta } from "@/features/relatorios/dados";

export const dynamic = "force-dynamic";

const TIPOS = ["falta", "validade", "parado"];

// So produto, tipo e dias/quantidade. Nenhum valor de dinheiro, lucro, cliente ou venda.
export default async function PaginaAlertas() {
  const ctx = await exigirContexto([...PAPEIS_ROTA["/alertas"]]);
  let alertas: Alerta[] = [];
  let falhou = false;
  try {
    alertas = (await lerAlertas(ctx.lojaId)).filter((a) => TIPOS.includes(a.tipo as string));
  } catch {
    falhou = true;
  }
  return (
    <main className="mx-auto max-w-md p-4 pb-28 md:max-w-3xl">
      <h1 className="text-lg font-semibold text-carvao">Alertas</h1>
      <Card className="mt-2">
        {falhou ? <p role="alert" className="text-sm text-vermelho">Não foi possível carregar os alertas.</p> : <AlertasLista alertas={alertas} ligar />}
      </Card>
      <AtualizarAuto />
    </main>
  );
}
