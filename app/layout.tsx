import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RegistarSW } from "@/components/registar-sw";
import { BarraNavegacao } from "@/components/ui/barra-navegacao";
import { getContexto } from "@/lib/sessao";
import { modulosDoPapel } from "@/lib/modulos";

export const metadata: Metadata = {
  title: "Gestão IA",
  description: "Sabe em 5 segundos se estás a ganhar ou a perder.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Gestão IA" },
};

export const viewport: Viewport = {
  themeColor: "#F5F0E8",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getContexto();
  return (
    <html lang="pt-AO">
      <body className={`min-h-screen bg-bege text-carvao antialiased ${ctx ? "pb-40" : ""}`}>
        {children}
        {ctx ? <BarraNavegacao modulos={modulosDoPapel(ctx.papel)} /> : null}
        <RegistarSW />
      </body>
    </html>
  );
}
