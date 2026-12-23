const SELECT = "h-12 rounded-xl border border-cinza bg-bege px-4 text-base";

export type TurnoOpcao = { id: string; nome: string; inicio: string; fim: string; ativo: boolean };

type Linha = { id: string; nome: string; hora_inicio: string; hora_fim: string; ativo: boolean };

export function paraOpcoes(linhas: Linha[]): TurnoOpcao[] {
  return linhas.map((t) => ({
    id: t.id,
    nome: t.nome,
    inicio: String(t.hora_inicio).slice(0, 5),
    fim: String(t.hora_fim).slice(0, 5),
    ativo: t.ativo,
  }));
}

export function CampoTurno({ turnos, inicial = "" }: { turnos: TurnoOpcao[]; inicial?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="turno_id" className="text-sm">
        Turno de entrada
      </label>
      <select id="turno_id" name="turno_id" defaultValue={inicial} className={SELECT}>
        <option value="">Sem turno</option>
        {turnos.map((t) => (
          <option key={t.id} value={t.id}>
            {t.nome} ({t.inicio} às {t.fim}){t.ativo ? "" : " - desativado"}
          </option>
        ))}
      </select>
      {turnos.length === 0 ? <span className="text-sm">Ainda não há turnos. Cria um em Funcionários, Turnos.</span> : null}
    </div>
  );
}
