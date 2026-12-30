import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import { RegistarSW } from "@/components/registar-sw";
import { ModalCriador } from "@/components/modal-criador";
import { BarraNavegacao } from "@/components/ui/barra-navegacao";
import { BotaoTerminarSessao } from "@/components/ui/botao-terminar-sessao";
import { CabecalhoMarca } from "@/components/ui/cabecalho-marca";
import { sair } from "@/app/(auth)/actions";
import { getContexto, type Contexto } from "@/lib/sessao";
import { itensFolhaMais, navegacaoDoPapel } from "@/lib/modulos";
import { lerAlertas } from "@/features/relatorios/dados";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", weight: ["600"], display: "swap" });

export const metadata: Metadata = {
  title: "Gestão IA",
  description: "Sabe em 5 segundos se estás a ganhar ou a perder.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  appleWebApp: { capable: true, title: "Gestão IA" },
};

export const viewport: Viewport = {
  themeColor: "#F8FAFC",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

// Ponto vermelho so quando ha problema real (falta ou validade). Se a leitura falhar, nao mostra ponto nem zero.
async function pontosVermelhos(ctx: Contexto): Promise<string[]> {
  if (ctx.papel === "caixa") return [];
  try {
    const alertas = await lerAlertas(ctx.lojaId);
    const real = alertas.some((a) => (a.tipo as string) === "falta" || (a.tipo as string) === "validade");
    if (!real) return [];
    return [ctx.papel === "dono" ? "/" : "/alertas"];
  } catch {
    return [];
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getContexto();
  const nav = ctx ? navegacaoDoPapel(ctx.papel) : null;
  const pontos = ctx ? await pontosVermelhos(ctx) : [];
  return (
    <html lang="pt-AO" className={`${inter.variable} ${sora.variable}`}>
      <body className={`min-h-screen bg-bege font-sans text-carvao antialiased ${ctx ? "pb-40 md:pb-0 md:pl-60" : ""}`}>
        {ctx && nav ? <CabecalhoMarca canto={nav.canto} /> : null}
        {children}
        {ctx && nav ? (
          <BarraNavegacao
            barra={nav.barra}
            mais={nav.mais}
            folha={itensFolhaMais(nav)}
            pontos={pontos}
            // O Dono termina a sessao em Definicoes. Caixa e Armazem nao tem Definicoes: ate existir "O meu perfil" mantem-no aqui.
            rodape={ctx.papel === "dono" ? null : <BotaoTerminarSessao acao={sair} />}
          />
        ) : null}
        {ctx ? <ModalCriador /> : null}
        <RegistarSW />
      </body>
    </html>
  );
}
