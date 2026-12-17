"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { INTERVALO_ATUALIZACAO_MS } from "./config";

// Atualiza os numeros sem botao: a cada 15 s e quando o ecra volta a ficar visivel.
export function AtualizarAuto() {
  const router = useRouter();
  useEffect(() => {
    const atualizar = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = setInterval(atualizar, INTERVALO_ATUALIZACAO_MS);
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [router]);
  return null;
}
