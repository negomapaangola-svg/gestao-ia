"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { CRIADOR, linkWhatsApp, rotaPermiteModal } from "@/features/criador/config";

function cookiePendente(): boolean {
  return document.cookie.split("; ").includes(`${CRIADOR.cookiePendente}=1`);
}

// A marca "pendente" fica so no sessionStorage do browser. O cookie e apenas a ponte entre o login (servidor) e o browser e apaga-se logo.
export function ModalCriador() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  const principal = useRef<HTMLAnchorElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const anterior = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!rotaPermiteModal(pathname)) {
      setAberto(false);
      return;
    }
    try {
      if (cookiePendente()) {
        sessionStorage.setItem(CRIADOR.chaveSessao, "1");
        document.cookie = `${CRIADOR.cookiePendente}=; path=/; max-age=0`;
      }
      setAberto(sessionStorage.getItem(CRIADOR.chaveSessao) === "1");
    } catch {
      setAberto(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (!aberto) return;
    anterior.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    principal.current?.focus();
  }, [aberto]);

  function fechar() {
    try {
      sessionStorage.removeItem(CRIADOR.chaveSessao);
    } catch {}
    setAberto(false);
    anterior.current?.focus();
  }

  function aoTeclar(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.stopPropagation();
      fechar();
      return;
    }
    if (e.key !== "Tab" || !caixa.current) return;
    const itens = Array.from(caixa.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
    if (itens.length === 0) return;
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    const ativo = document.activeElement;
    if (e.shiftKey && (ativo === primeiro || !caixa.current.contains(ativo))) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && (ativo === ultimo || !caixa.current.contains(ativo))) {
      e.preventDefault();
      primeiro.focus();
    }
  }

  function aoTocarFora(e: MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) fechar();
  }

  if (!aberto) return null;
  const c = CRIADOR.cores;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-4 md:items-center"
      onMouseDown={aoTocarFora}
      onKeyDown={aoTeclar}
    >
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby="criador-titulo"
        className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border p-5"
        style={{ backgroundColor: c.fundo, color: c.texto, borderColor: c.borda }}
      >
        <h2 id="criador-titulo" className="text-sm font-medium">
          {CRIADOR.titulo}
        </h2>
        <div className="flex flex-col gap-2">
          <p className="text-xl font-semibold">{CRIADOR.nome}</p>
          <p className="text-base">{CRIADOR.mensagem}</p>
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-base">
            WhatsApp: <span className="font-semibold">{CRIADOR.whatsappExibido}</span>
          </p>
          <a
            ref={principal}
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-14 w-full items-center justify-center rounded-xl px-4 text-base font-semibold"
            style={{ backgroundColor: c.acao, color: c.fundo }}
          >
            {CRIADOR.botaoPrincipal}
          </a>
          <button
            type="button"
            onClick={fechar}
            className="flex min-h-12 w-full items-center justify-center rounded-xl border px-4 text-base"
            style={{ borderColor: c.borda, color: c.texto, backgroundColor: "transparent" }}
          >
            {CRIADOR.botaoSecundario}
          </button>
        </div>
      </div>
    </div>
  );
}
