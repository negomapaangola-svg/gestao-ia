"use client";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ModalConfirmar, type TomModal } from "@/components/ui/modal-confirmar";
import { useAviso } from "@/components/ui/aviso-topo";
import { alterarEstadoFuncionario } from "./actions";

type Alvo = "ativo" | "suspenso" | "desligado";
type Pendente = "suspenso" | "desligado";

const CFG: Record<Alvo, { titulo: string; texto: string; confirmar: string; tom: TomModal; aviso: string }> = {
  suspenso: { titulo: "Suspender funcionário?", texto: "O funcionário fica sem acesso até o reativares.", confirmar: "Suspender", tom: "suspenso", aviso: "Funcionário suspenso" },
  desligado: { titulo: "Bloquear funcionário?", texto: "O bloqueio é definitivo. O funcionário não volta a trabalhar no sistema e o email dele fica livre para outro funcionário.", confirmar: "Bloquear", tom: "bloqueado", aviso: "Funcionário bloqueado" },
  ativo: { titulo: "Reativar funcionário?", texto: "O funcionário volta a ter acesso ao sistema.", confirmar: "Reativar", tom: "neutro", aviso: "Funcionário reativado" },
};

const COR: Record<Pendente, string> = { suspenso: "bg-[#D4A017] text-carvao", desligado: "bg-vermelho text-branco" };

export function AcoesEstado({ id, estado }: { id: string; estado: string }) {
  const router = useRouter();
  const aviso = useAviso();
  const [pendente, setPendente] = useState<Pendente | null>(null);
  const [motivo, setMotivo] = useState("");
  const [alvo, setAlvo] = useState<Alvo | null>(null);
  const feito = useRef<Alvo | null>(null);
  const [res, acao, aEnviar] = useActionState(alterarEstadoFuncionario.bind(null, id), undefined);
  const [, iniciar] = useTransition();

  useEffect(() => {
    if (res?.ok && feito.current) {
      aviso({ texto: CFG[feito.current].aviso, ver: `/definicoes/utilizadores/${id}` });
      feito.current = null;
      setAlvo(null);
      setPendente(null);
      setMotivo("");
      router.push("/definicoes/utilizadores");
    } else if (res?.erro) {
      setAlvo(null);
    }
  }, [res, aviso, id, router]);

  const confirmar = () => {
    if (!alvo) return;
    feito.current = alvo;
    const fd = new FormData();
    fd.set("estado", alvo);
    fd.set("motivo", alvo === "ativo" ? "" : motivo);
    iniciar(() => {
      acao(fd);
    });
  };

  return (
    <>
      {pendente ? (
        <div className="flex flex-col gap-3">
          <label htmlFor="motivo" className="text-sm">
            {pendente === "suspenso" ? "Motivo da suspensão" : "Motivo do bloqueio"}
          </label>
          <textarea id="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={500} rows={3} className="rounded-xl border border-cinza bg-bege p-3 text-base" />
          <button type="button" disabled={motivo.trim().length < 3} onClick={() => setAlvo(pendente)} className={`h-12 w-full rounded-xl text-base font-semibold disabled:opacity-50 ${COR[pendente]}`}>
            Continuar
          </button>
          <button
            type="button"
            onClick={() => {
              setPendente(null);
              setMotivo("");
            }}
            className="h-12 w-full rounded-xl border border-cinza text-base"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {estado === "ativo" ? (
            <button type="button" onClick={() => setPendente("suspenso")} className="h-12 w-full rounded-xl bg-[#D4A017] text-base font-semibold text-carvao">
              Suspender
            </button>
          ) : (
            <button type="button" onClick={() => setAlvo("ativo")} className="h-12 w-full rounded-xl border border-verde text-base font-semibold">
              Reativar
            </button>
          )}
          <button type="button" onClick={() => setPendente("desligado")} className="h-12 w-full rounded-xl bg-vermelho text-base font-semibold text-branco">
            Bloquear
          </button>
        </div>
      )}
      {res?.erro ? <span className="text-sm text-vermelho">{res.erro}</span> : null}
      <ModalConfirmar
        aberto={alvo !== null}
        titulo={alvo ? CFG[alvo].titulo : ""}
        confirmar={alvo ? CFG[alvo].confirmar : ""}
        tom={alvo ? CFG[alvo].tom : "neutro"}
        aEnviar={aEnviar}
        aConfirmar={confirmar}
        aCancelar={() => setAlvo(null)}
      >
        <span>{alvo ? CFG[alvo].texto : ""}</span>
        {alvo && alvo !== "ativo" ? <span className="text-sm">Motivo: {motivo}</span> : null}
      </ModalConfirmar>
    </>
  );
}
