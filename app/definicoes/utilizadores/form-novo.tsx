"use client";
import { useActionState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { adicionarUtilizador } from "./actions";

const SELECT = "h-12 rounded-xl border border-cinza bg-bege px-4 text-base";

export function FormNovo() {
  const [estado, acao] = useActionState(adicionarUtilizador, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) ref.current?.reset();
  }, [estado]);
  return (
    <form ref={ref} action={acao} className="flex flex-col gap-4">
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
      <Input rotulo="Palavra-passe provisória" name="password" type="text" minLength={8} />
      <details className="flex flex-col gap-4">
        <summary className="cursor-pointer py-2 text-sm">Ver mais</summary>
        <div className="flex flex-col gap-4">
          <Input rotulo="Telefone" name="telefone" type="tel" />
          <Input rotulo="Função" name="funcao" type="text" />
          <Input rotulo="Início" name="inicio" type="date" />
          <Input rotulo="Salário base (Kz)" name="salario" type="number" min={0} step="0.01" />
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
      {estado?.erro ? <span className="text-sm text-vermelho">{estado.erro}</span> : null}
      {estado?.ok ? <span className="text-sm">Funcionário adicionado.</span> : null}
      <BotaoSubmit>Adicionar</BotaoSubmit>
    </form>
  );
}
