export type Leitura = { ok: true; valor: number } | { ok: false; erro: string };

export type UnidadeValor = "pcs" | "kg" | "ltrs";

const ESPACOS = /[\s\u00a0\u202f]/g;
const SIMPLES = /^(\d{1,12})(?:,(\d{1,2}))?$/;
const MILHARES = /^(\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/;

function falha(erro: string): Leitura {
  return { ok: false, erro };
}

// Kz em centimos (inteiro). Ponto so como separador de milhares (grupos de 3), virgula para os centimos.
export function lerCentimos(texto: string): Leitura {
  const bruto = texto.trim();
  if (bruto === "") return falha("Escreva um valor.");
  const agrupado = /^\d{1,3}(?:[\s\u00a0\u202f]\d{3})+(?:,\d{1,2})?$/.test(bruto) ? bruto.replace(ESPACOS, "") : bruto;
  const m = SIMPLES.exec(agrupado) ?? MILHARES.exec(agrupado);
  if (m) {
    const inteiro = m[1].replace(/\./g, "");
    if (inteiro.length > 12) return falha("Valor demasiado grande.");
    return { ok: true, valor: Number(inteiro) * 100 + Number((m[2] ?? "").padEnd(2, "0")) };
  }
  if (/^\d+\.\d{1,2}$/.test(agrupado)) return falha("Use vírgula para os cêntimos.");
  return falha("Valor inválido. Exemplo: 150.000 ou 1.500,50.");
}

// Quantidade em milesimas (inteiro). pcs: so inteiros. kg e ltrs: ponto ou virgula decimal, ate 3 casas.
export function lerMilesimas(texto: string, unidade: UnidadeValor): Leitura {
  const t = texto.trim();
  if (t === "") return falha("Escreva a quantidade.");
  if (unidade === "pcs") {
    const agrupado = /^\d{1,3}(?:[\s\u00a0\u202f]\d{3})+$/.test(t) ? t.replace(ESPACOS, "") : t;
    if (/^\d{1,12}$/.test(agrupado) || /^\d{1,3}(?:\.\d{3})+$/.test(agrupado)) {
      return { ok: true, valor: Number(agrupado.replace(/\./g, "")) * 1000 };
    }
    return falha("Pcs só aceita números inteiros.");
  }
  const m = /^(\d{0,12})(?:[.,](\d{1,3}))?$/.exec(t);
  if (m && (m[1] !== "" || m[2] !== undefined)) {
    return { ok: true, valor: Number(m[1] || "0") * 1000 + Number((m[2] ?? "").padEnd(3, "0")) };
  }
  if (/^\d*[.,]\d{4,}$/.test(t)) return falha("Use até 3 casas decimais.");
  return falha("Quantidade inválida. Exemplo: 1,5");
}

export function centimosParaKz(centimos: number): number {
  return centimos / 100;
}

export function milesimasParaNumero(milesimas: number): number {
  return milesimas / 1000;
}
