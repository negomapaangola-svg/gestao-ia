import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import { RegistarSW } from "@/components/registar-sw";
import { BarraNavegacao } from "@/components/ui/barra-navegacao";
import { CabecalhoMarca } from "@/components/ui/cabecalho-marca";
import { getContexto } from "@/lib/sessao";
import { modulosDoPapel } from "@/lib/modulos";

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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getContexto();
  return (
    <html lang="pt-AO" className={`${inter.variable} ${sora.variable}`}>
      <body className={`min-h-screen bg-bege font-sans text-carvao antialiased ${ctx ? "pb-40 md:pb-0 md:pl-60" : ""}`}>
        {ctx ? <CabecalhoMarca /> : null}
        {children}
        {ctx ? <BarraNavegacao modulos={modulosDoPapel(ctx.papel)} /> : null}
        <RegistarSW />
      </body>
    </html>
  );
}
