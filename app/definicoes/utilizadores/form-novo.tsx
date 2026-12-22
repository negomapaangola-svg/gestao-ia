"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { InputPalavraPasse } from "@/components/ui/input-palavra-passe";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { useAviso } from "@/components/ui/aviso-topo";
import { adicionarUtilizador } from "./actions";
import { CampoSalario } from "./campo-salario";

const SELECT = "h-12 rounded-xl border border-cinza bg-bege px-4 text-base";

export function FormNovo() {
  const router = useRouter();
  const aviso = useAviso();
  const [estado, acao] = useActionState(adicionarUtilizador, undefined);
  const [editado, setEditado] = useState(false);
  useEffect(() => {
    if (estado?.ok && estado.id) {
      aviso({ texto: "Funcionário adicionado", ver: `/definicoes/utilizadores/${estado.id}` });
      router.push("/definicoes/utilizadores");
    }
  }, [estado, aviso, router]);
  return (
    <form
      action={(dados) => {
        setEditado(false);
        acao(dados);
      }}
      onInput={() => setEditado(true)}
      className="flex flex-col gap-4"
    >
      <Input rotulo="Nome" name="nome" type="text" required />
      <div className="flex flex-col gap-1">
        <label htmlFor="papel" className="text-sm">
          Papel
        </label>
        <select id="papel" name="papel" defaultValue="caixa" className={SELECT}>
          <option value="caixa">Caixa</option>
          <option value="armazem">Armazém</option>
        </select>
      </div>
      <Input rotulo="Email" name="email" type="email" />
      <InputPalavraPasse rotulo="Palavra-passe provisória" name="password" type="text" />
      <details className="flex flex-col gap-4">
        <summary className="cursor-pointer py-2 text-sm">Ver mais</summary>
        <div className="flex flex-col gap-4">
          <Input rotulo="Telefone" name="telefone" type="tel" />
          <Input rotulo="Função" name="funcao" type="text" />
          <Input rotulo="Início" name="inicio" type="date" />
          <CampoSalario />
          <div className="flex flex-col gap-1">
            <label htmlFor="turno" className="text-sm">
              Turno
            </label>
            <select id="turno" name="turno" defaultValue="dia_todo" className={SELECT}>
              <option value="manha">Manhã</option>
              <option value="tarde">Tarde</option>
              <option value="dia_todo">Dia todo</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="acesso" className="text-sm">
              Tem acesso ao sistema
            </label>
            <select id="acesso" name="acesso" defaultValue="sim" className={SELECT}>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </select>
          </div>
        </div>
      </details>
      {estado?.erro && !editado ? <span className="text-sm text-vermelho">{estado.erro}</span> : null}
      <BotaoSubmit>Guardar</BotaoSubmit>
    </form>
  );
}
