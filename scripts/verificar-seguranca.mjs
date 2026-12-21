import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const falhas = [];
const MIN = [15, 2, 3];

const versao = JSON.parse(readFileSync("node_modules/next/package.json", "utf8")).version;
const partes = versao.split(".").map((n) => parseInt(n, 10));
const antigo = MIN.reduce((r, m, i) => (r !== 0 ? r : Math.sign(partes[i] - m)), 0) < 0;
if (antigo) falhas.push(`Next ${versao} instalado; minimo 15.2.3.`);

const PERIGOSOS = /NEXT_PUBLIC_[A-Z0-9_]*(SECRET|SERVICE|PRIVATE|PASSWORD|PASSWD|TOKEN)/;
function ver(dir) {
  for (const nome of readdirSync(dir)) {
    if (["node_modules", ".next", ".git"].includes(nome)) continue;
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) ver(p);
    else if (/\.(ts|tsx|js|mjs|yml|yaml|json|md)$|^\.env/.test(nome) && !p.includes("verificar-seguranca")) {
      if (PERIGOSOS.test(readFileSync(p, "utf8"))) falhas.push(`Nome suspeito NEXT_PUBLIC_ em ${p}.`);
    }
  }
}
ver(".");

if (falhas.length) {
  console.error(falhas.join("\n"));
  process.exit(1);
}
console.log(`Next ${versao} OK. Sem variaveis NEXT_PUBLIC_ suspeitas.`);
