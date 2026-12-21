"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export type Aviso = { texto: string; ver?: string };

const Contexto = createContext<(a: Aviso) => void>(() => {});

export function useAviso() {
  return useContext(Contexto);
}

const DURACAO = 5000;
const SAIDA = 300;

export function AvisosProvider({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [visivel, setVisivel] = useState(false);
  const temporizadores = useRef<number[]>([]);

  const mostrar = useCallback((a: Aviso) => {
    temporizadores.current.forEach((t) => window.clearTimeout(t));
    temporizadores.current = [];
    setAviso(a);
    setVisivel(false);
    temporizadores.current.push(window.setTimeout(() => setVisivel(true), 30));
    temporizadores.current.push(window.setTimeout(() => setVisivel(false), DURACAO));
    temporizadores.current.push(window.setTimeout(() => setAviso(null), DURACAO + SAIDA));
  }, []);

  useEffect(() => {
    const guardados = temporizadores;
    return () => guardados.current.forEach((t) => window.clearTimeout(t));
  }, []);

  return (
    <Contexto.Provider value={mostrar}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center p-4">
        {aviso ? (
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-xl border border-cinza bg-branco p-3 shadow-lg transition-all duration-300 ease-out ${visivel ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={20} strokeWidth={1.8} aria-hidden />
              {aviso.texto}
            </span>
            {aviso.ver ? (
              <Link href={aviso.ver} onClick={() => setVisivel(false)} className="flex h-10 shrink-0 items-center rounded-lg border border-verde px-4 text-base font-semibold">
                Ver
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </Contexto.Provider>
  );
}
