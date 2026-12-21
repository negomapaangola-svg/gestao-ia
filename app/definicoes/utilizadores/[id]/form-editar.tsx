"use client";
import { useActionState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { useAviso } from "@/components/ui/aviso-topo";
import { editarFuncionario } from "../actions";
import { CampoSalario, type SalarioInicial } from "../campo-salario";

const SELECT = "h-12 rounded-xl border border-cinza bg-bege px-4 text-base";

export type Dados = {
  id: string;
  nome: string;
  telefone: string;
  funcao: string;
  papel: string;
  inicio: string;
  turno: string;
  email: string;
  salario: SalarioInicial;
};

export function FormEditar({ d }: { d: Dados }) {
  const aviso = useAviso();
  const [estado, acao] = useActionState(editarFuncionario.bind(null, d.id), undefined);
  const dono = d.papel === "dono";
  useEffect(() => {
    if (estado?.ok) aviso({ texto: "Alterações guardadas" });
  }, [estado, aviso]);
  return (
    <form action={acao} className="flex flex-col gap-4">
      <Input rotulo="Nome" name="nome" type="text" defaultValue={d.nome} required />
      <Input rotulo="Telefone" name="telefone" type="tel" defaultValue={d.telefone} />
      {dono ? (
        <div className="flex flex-col gap-1">
          <span className="text-sm">Email</span>
          <span className="flex h-12 items-center rounded-xl border border-cinza px-4 text-base">{d.email}</span>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="papel" className="text-sm">
              Papel
            </label>
            <select id="papel" name="papel" defaultValue={d.papel} className={SELECT}>
              <option value="caixa">Caixa</option>
              <option value="armazem">Armazém</option>
            </select>
          </div>
          <details className="flex flex-col gap-4">
            <summary className="cursor-pointer py-2 text-sm">Ver mais</summary>
            <div className="flex flex-col gap-4">
              <Input rotulo="Função" name="funcao" type="text" defaultValue={d.funcao} />
              <Input rotulo="Início" name="inicio" type="date" defaultValue={d.inicio} />
              <CampoSalario inicial={d.salario} />
              <div className="flex flex-col gap-1">
                <label htmlFor="turno" className="text-sm">
                  Turno
                </label>
                <select id="turno" name="turno" defaultValue={d.turno} className={SELECT}>
                  <option value="manha">Manhã</option>
                  <option value="tarde">Tarde</option>
                  <option value="dia_todo">Dia todo</option>
                </select>
              </div>
            </div>
          </details>
        </>
      )}
      {estado?.erro ? <span className="text-sm text-vermelho">{estado.erro}</span> : null}
      <BotaoSubmit>Guardar</BotaoSubmit>
    </form>
  );
}
