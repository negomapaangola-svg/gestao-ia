"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

// Falha de consulta: mensagem simples e nova tentativa, sem erro tecnico e sem esconder o resto do ecra.
export function ErroConsulta() {
  const router = useRouter();
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-vermelho p-4 text-carvao">
      <p className="text-sm">Não foi possível carregar os dados.</p>
      <Button variante="secundario" type="button" onClick={() => router.refresh()}>
        Tentar novamente
      </Button>
    </div>
  );
}
