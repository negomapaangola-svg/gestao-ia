"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { Folha, classeCampo } from "./comum";

export function FolhaNovoCliente({ erro, onFechar, onCriar }: { erro: string; onFechar: () => void; onCriar: (nome: string, telefone: string) => Promise<boolean> }) {
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [aGuardar, setAGuardar] = useState(false);

  async function guardar() {
    if (aGuardar) return;
    setAGuardar(true);
    const ok = await onCriar(nome, tel);
    setAGuardar(false);
    if (ok) onFechar();
  }

  return (
    <Folha titulo="Novo cliente" onFechar={onFechar}>
      <input autoFocus aria-label="Nome" placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} className={classeCampo} />
      <input aria-label="Telefone" placeholder="Telefone" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} className={classeCampo} />
      {erro ? <p role="alert" className="text-sm text-vermelho">{erro}</p> : null}
      <Button disabled={aGuardar || nome.trim() === ""} onClick={() => void guardar()}>{aGuardar ? "A guardar" : "Guardar cliente"}</Button>
    </Folha>
  );
}
