import { lerCentimos, lerMilesimas, type Leitura } from "@/lib/valores";
import type { Unidade } from "./tipos";

// numeric(14,3): no máximo 14 algarismos contando as milésimas.
const MAX_MILESIMAS = 99_999_999_999_999;

export function lerQuantidadeMercadoria(texto: string, unidade: Unidade): Leitura {
  const leitura = lerMilesimas(texto, unidade);
  if (!leitura.ok) return leitura;
  if (leitura.valor <= 0) return { ok: false, erro: "A quantidade deve ser maior que zero." };
  if (leitura.valor > MAX_MILESIMAS) return { ok: false, erro: "Quantidade demasiado grande." };
  return leitura;
}

export function lerPrecoMercadoria(texto: string): Leitura {
  return lerCentimos(texto);
}
