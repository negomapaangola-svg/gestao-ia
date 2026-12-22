import { exigirContexto } from "@/lib/sessao";
import { listarMercadorias } from "@/features/mercadorias/dados";
import { EntradaForm } from "@/features/mercadorias/entrada-form";

export default async function PaginaEntrada({ searchParams }: { searchParams: Promise<{ produto?: string }> }) {
  const ctx = await exigirContexto(["dono", "armazem"]);
  const { produto } = await searchParams;
  const { produtos, armazens, erroLista, erroArmazens } = await listarMercadorias(ctx.lojaId, ctx.papel);
  const opcoes = produtos.map((p) => ({ id: p.id, nome: p.nome, unidade: p.unidade, preco_venda: p.preco_venda }));
  return (
    <main className="mx-auto max-w-md px-4 pb-40 pt-6">
      <h1 className="mb-4 text-xl font-semibold text-carvao">Entrada de mercadoria</h1>
      <EntradaForm
        produtos={opcoes}
        armazens={armazens}
        produtoInicial={produto}
        erroLista={erroLista}
        erroArmazens={erroArmazens}
      />
    </main>
  );
}
