export function formatarKz(valor: number | string): string {
  const n = typeof valor === "string" ? Number(valor) : valor;
  if (!Number.isFinite(n)) return "0 Kz";
  const negativo = n < 0;
  const abs = Math.abs(n);
  const [inteiro, dec] = abs.toFixed(2).split(".");
  const milhares = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const texto = dec === "00" ? milhares : `${milhares},${dec}`;
  return `${negativo ? "-" : ""}${texto} Kz`;
}
