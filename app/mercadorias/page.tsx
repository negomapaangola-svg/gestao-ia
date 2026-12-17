import { exigirContexto } from "@/lib/sessao";
import { listarMercadorias } from "@/features/mercadorias/dados";
import { ListaMercadorias } from "@/features/mercadorias/lista-mercadorias";

export default async function PaginaMercadorias() {
  const ctx = await exigirContexto();
  const { produtos, armazens } = await listarMercadorias(ctx.lojaId, ctx.papel);
  return (
    <main className="mx-auto max-w-md px-4 pb-40 pt-6">
      <h1 className="mb-4 text-xl font-semibold text-carvao">Mercadorias</h1>
      <ListaMercadorias produtos={produtos} armazens={armazens} podeEntrada={ctx.papel !== "caixa"} />
    </main>
  );
}
