import { exigirContexto } from "@/lib/sessao";
import { PAPEIS_ROTA } from "@/lib/modulos";
import { listarMercadorias } from "@/features/mercadorias/dados";
import { ListaMercadorias } from "@/features/mercadorias/lista-mercadorias";

export default async function PaginaMercadorias() {
  const ctx = await exigirContexto([...PAPEIS_ROTA["/mercadorias"]]);
  const { produtos, armazens, erroLista, erroArmazens } = await listarMercadorias(ctx.lojaId, ctx.papel);
  return (
    <main className="mx-auto max-w-md px-4 pb-40 pt-6">
      <h1 className="mb-4 text-xl font-semibold text-carvao">Mercadorias</h1>
      <ListaMercadorias
        produtos={produtos}
        armazens={armazens}
        podeEntrada={ctx.papel !== "caixa"}
        erroLista={erroLista}
        erroArmazens={erroArmazens}
      />
      {ctx.papel !== "caixa" && (
        <nav className="mt-4 flex flex-col text-carvao" aria-label="Gestão de mercadorias">
          <a className="py-3 text-center underline" href="/mercadorias/gerir">Editar e transferir</a>
          <a className="py-3 text-center underline" href="/mercadorias/compras">Lista de compras</a>
          <a className="py-3 text-center underline" href="/mercadorias/definicoes">Definições</a>
        </nav>
      )}
    </main>
  );
}
