"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Pencil, Plus, SlidersHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Etiqueta, ROTULO_ESTADO, tomEstado } from "@/components/ui/etiqueta";

export type Funcionario = { id: string; nome: string; papel: string; estado: string; funcao: string | null };

const PAPEL: Record<string, string> = { dono: "Dono", caixa: "Caixa", armazem: "Armazém" };
const ESTADOS = [
  { valor: "todos", rotulo: "Todos" },
  { valor: "ativo", rotulo: "Ativos" },
  { valor: "suspenso", rotulo: "Suspensos" },
  { valor: "desligado", rotulo: "Bloqueados" },
];
const PAPEIS = [
  { valor: "todos", rotulo: "Todos" },
  { valor: "dono", rotulo: "Dono" },
  { valor: "caixa", rotulo: "Caixa" },
  { valor: "armazem", rotulo: "Armazém" },
];

function Opcoes({ opcoes, valor, aoEscolher }: { opcoes: { valor: string; rotulo: string }[]; valor: string; aoEscolher: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={valor === o.valor}
          onClick={() => aoEscolher(o.valor)}
          className={`h-11 rounded-full border px-4 text-base ${valor === o.valor ? "border-verde font-semibold" : "border-cinza"}`}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

export function Lista({ equipa }: { equipa: Funcionario[] }) {
  const [aberto, setAberto] = useState(false);
  const [estado, setEstado] = useState("todos");
  const [papel, setPapel] = useState("todos");
  const visiveis = useMemo(
    () => equipa.filter((f) => (estado === "todos" || f.estado === estado) && (papel === "todos" || f.papel === papel)),
    [equipa, estado, papel],
  );
  const filtros = (estado !== "todos" ? 1 : 0) + (papel !== "todos" ? 1 : 0);
  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <BotaoVoltar href="/definicoes" />
        <div className="flex items-center gap-2">
          <Link href="/definicoes/turnos" className="flex h-11 items-center gap-2 rounded-xl border border-cinza px-4 text-base">
            <Clock size={20} strokeWidth={1.8} aria-hidden />
            Turnos
          </Link>
          <button type="button" onClick={() => setAberto(true)} className="flex h-11 items-center gap-2 rounded-xl border border-cinza px-4 text-base">
            <SlidersHorizontal size={20} strokeWidth={1.8} aria-hidden />
            Filtrar{filtros > 0 ? ` (${filtros})` : ""}
          </button>
        </div>
      </div>
      <h1 className="text-xl font-semibold">Funcionários</h1>
      {equipa.length === 0 ? <Card>Ainda não há funcionários.</Card> : null}
      {equipa.length > 0 && visiveis.length === 0 ? <Card>Nenhum funcionário com este filtro.</Card> : null}
      {visiveis.map((f) => (
        <Card key={f.id} className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <span className="truncate">{f.nome}</span>
            <span className="flex flex-wrap gap-2">
              {f.papel === "dono" ? (
                <Etiqueta tom="dono">Dono</Etiqueta>
              ) : (
                <>
                  <Etiqueta>{PAPEL[f.papel] ?? f.papel}</Etiqueta>
                  <Etiqueta tom={tomEstado(f.estado)}>{ROTULO_ESTADO[f.estado] ?? f.estado}</Etiqueta>
                </>
              )}
            </span>
          </div>
          <Link href={`/definicoes/utilizadores/${f.id}`} className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-verde px-4 text-base">
            <Pencil size={18} strokeWidth={1.8} aria-hidden />
            Editar
          </Link>
        </Card>
      ))}
      <Link href="/definicoes/utilizadores/novo" className="sticky bottom-4 flex h-14 items-center justify-center gap-2 rounded-xl bg-verde text-base font-semibold text-branco">
        <Plus size={22} strokeWidth={2} aria-hidden />
        Adicionar funcionário
      </Link>
      <div className={`fixed inset-0 z-40 transition-[opacity,visibility] duration-300 ${aberto ? "visible opacity-100" : "invisible opacity-0"}`}>
        <button type="button" aria-label="Fechar filtro" tabIndex={aberto ? 0 : -1} onClick={() => setAberto(false)} className="absolute inset-0 bg-carvao/40" />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtrar funcionários"
          className={`absolute inset-x-0 bottom-0 mx-auto flex max-w-md flex-col gap-4 rounded-t-2xl bg-branco p-4 transition-transform duration-300 ease-out ${aberto ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Filtrar</h2>
            <button
              type="button"
              onClick={() => {
                setEstado("todos");
                setPapel("todos");
              }}
              className="h-11 px-2 text-base"
            >
              Limpar
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm">Estado</span>
            <Opcoes opcoes={ESTADOS} valor={estado} aoEscolher={setEstado} />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm">Papel</span>
            <Opcoes opcoes={PAPEIS} valor={papel} aoEscolher={setPapel} />
          </div>
          <button type="button" onClick={() => setAberto(false)} className="h-14 rounded-xl bg-verde text-base font-semibold text-branco">
            Ver {visiveis.length} {visiveis.length === 1 ? "funcionário" : "funcionários"}
          </button>
        </div>
      </div>
    </main>
  );
}
