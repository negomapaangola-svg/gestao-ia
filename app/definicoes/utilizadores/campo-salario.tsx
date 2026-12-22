"use client";
import { useState } from "react";
import { lerCentimos } from "@/lib/valores";

export type Periodo = "diario" | "semanal" | "mensal";

const ROTULO: Record<Periodo, string> = { diario: "Diário", semanal: "Semanal", mensal: "Mensal" };
const PERIODOS: Periodo[] = ["diario", "semanal", "mensal"];
const CAMPO = "h-12 rounded-xl border border-cinza bg-bege px-4 text-base";

function kz(n: number): string {
  return `${new Intl.NumberFormat("pt-AO", { maximumFractionDigits: 2 }).format(n)} Kz`;
}

export function calcularPeriodos(valor: number, periodo: Periodo, dias: number): Record<Periodo, number> {
  const semanal = periodo === "mensal" ? (valor * 12) / 52 : periodo === "semanal" ? valor : valor * dias;
  const mensal = periodo === "mensal" ? valor : (semanal * 52) / 12;
  const diario = periodo === "diario" ? valor : semanal / dias;
  return { diario, semanal, mensal };
}

export type SalarioInicial = { valor: string; periodo: Periodo; usado: Periodo; dias: number };

export function CampoSalario({ inicial }: { inicial?: SalarioInicial }) {
  // O valor guardado vem com ponto decimal; no campo mostra-se com virgula, como se escreve.
  const [valor, setValor] = useState(inicial?.valor.replace(".", ",") ?? "");
  const [periodo, setPeriodo] = useState<Periodo>(inicial?.periodo ?? "mensal");
  const [usado, setUsado] = useState<Periodo>(inicial?.usado ?? inicial?.periodo ?? "mensal");
  const [tocou, setTocou] = useState(Boolean(inicial));
  const [dias, setDias] = useState(inicial?.dias ?? 5);
  const leitura = valor.trim() === "" ? null : lerCentimos(valor);
  const numero = leitura && leitura.ok ? leitura.valor / 100 : null;
  const erroValor = leitura && !leitura.ok ? leitura.erro : null;
  const calculado = numero !== null ? calcularPeriodos(numero, periodo, dias) : null;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="salario" className="text-sm">
          Salário base (Kz)
        </label>
        <input
          id="salario"
          name="salario"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          aria-invalid={erroValor !== null}
          aria-describedby={erroValor !== null ? "salario-erro" : undefined}
          className={CAMPO}
        />
        {erroValor !== null ? (
          <p id="salario-erro" role="alert" className="text-sm text-vermelho">
            {erroValor}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="periodo" className="text-sm">
          Valor escrito por
        </label>
        <select
          id="periodo"
          name="periodo"
          value={periodo}
          onChange={(e) => {
            const novo = e.target.value as Periodo;
            setPeriodo(novo);
            if (!tocou) setUsado(novo);
          }}
          className={CAMPO}
        >
          {PERIODOS.map((p) => (
            <option key={p} value={p}>
              {ROTULO[p]}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="dias" className="text-sm">
          Dias de trabalho por semana
        </label>
        <select id="dias" name="dias" value={dias} onChange={(e) => setDias(Number(e.target.value))} className={CAMPO}>
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm">Período usado para o custo</legend>
        {PERIODOS.map((p) => (
          <label key={p} className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 ${usado === p ? "border-verde" : "border-cinza"}`}>
            <span className="flex items-center gap-3">
              <input
                type="radio"
                name="usado"
                value={p}
                checked={usado === p}
                onChange={() => {
                  setUsado(p);
                  setTocou(true);
                }}
              />
              <span>{ROTULO[p]}</span>
            </span>
            <span>{calculado ? kz(calculado[p]) : "—"}</span>
          </label>
        ))}
        <span className="text-sm">Os três valores são calculados. Só o período marcado conta para o custo.</span>
      </fieldset>
    </div>
  );
}
