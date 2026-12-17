"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { formatarCent } from "./calculo";

export type ClienteLinha = { id: string; nome: string; telefone: string | null; deveCent: number };

const classeCampo = "h-12 w-full rounded-xl border border-cinza bg-bege px-4 text-base text-carvao outline-none focus:border-verde";

export default function ClientesCliente({ lojaId, clientes }: { lojaId: string; clientes: ClienteLinha[] }) {
  const router = useRouter();
  const [aAdicionar, setAAdicionar] = useState(false);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const [verMais, setVerMais] = useState(false);
  const visiveis = verMais ? clientes : clientes.slice(0, 7);

  async function guardar() {
    if (!nome.trim()) {
      setErro("Escreva o nome do cliente.");
      return;
    }
    setAGuardar(true);
    const supabase = createClient();
    const { error } = await supabase.from("clientes").insert({ loja_id: lojaId, nome: nome.trim(), telefone: telefone.trim() || null });
    setAGuardar(false);
    if (error) {
      setErro("Nao foi possivel guardar o cliente.");
      return;
    }
    setNome("");
    setTelefone("");
    setErro("");
    setAAdicionar(false);
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 bg-bege px-4 pb-44 pt-6 text-carvao">
      <h1 className="text-xl font-semibold">Clientes</h1>
      {aAdicionar ? (
        <div className="flex flex-col gap-3">
          <input placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} className={classeCampo} />
          <input placeholder="Telefone" inputMode="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} className={classeCampo} />
          {erro ? <p className="text-vermelho">{erro}</p> : null}
          <Button fixo disabled={aGuardar} onClick={guardar}>Guardar cliente</Button>
        </div>
      ) : (
        <>
          {clientes.length === 0 ? <p>Ainda sem clientes.</p> : null}
          <div className="flex flex-col gap-2">
            {visiveis.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 rounded-2xl border border-cinza p-4">
                <span className="flex flex-col"><span className="font-semibold">{c.nome}</span><span className="text-sm">{c.telefone ?? ""}</span></span>
                <span className={c.deveCent > 0 ? "font-semibold text-vermelho" : "font-semibold"}>{c.deveCent > 0 ? formatarCent(c.deveCent) : "Sem dívida"}</span>
              </div>
            ))}
            {!verMais && clientes.length > 7 ? (
              <button type="button" onClick={() => setVerMais(true)} className="h-12 rounded-xl border border-cinza">Ver mais</button>
            ) : null}
          </div>
          <Button fixo onClick={() => setAAdicionar(true)}><Plus size={22} />Adicionar cliente</Button>
        </>
      )}
    </main>
  );
}
