"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LogOut } from "lucide-react";
import { ModalConfirmar } from "./modal-confirmar";

// Botao vermelho que pede confirmacao antes de terminar a sessao.
// O modal vai para o body: dentro do BottomSheet (com transform) um modal fixo ficaria preso ao painel.
export function BotaoTerminarSessao({ acao }: { acao: (formData: FormData) => void | Promise<void> }) {
  const [aberto, setAberto] = useState(false);
  const [aEnviar, setAEnviar] = useState(false);
  const [montado, setMontado] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);
  useEffect(() => setMontado(true), []);
  return (
    <>
      <button type="button" onClick={() => setAberto(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-vermelho text-base font-semibold text-branco">
        <LogOut size={20} aria-hidden />
        Terminar sessão
      </button>
      <form ref={formulario} action={acao} className="hidden" />
      {montado
        ? createPortal(
            <ModalConfirmar
              aberto={aberto}
              titulo="Terminar sessão?"
              confirmar="Terminar sessão"
              tom="bloqueado"
              aEnviar={aEnviar}
              aConfirmar={() => {
                setAEnviar(true);
                formulario.current?.requestSubmit();
              }}
              aCancelar={() => setAberto(false)}
            >
              <p>Vai sair da sua conta neste dispositivo.</p>
            </ModalConfirmar>,
            document.body,
          )
        : null}
    </>
  );
}
