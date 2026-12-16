import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RegistarSW } from "@/components/registar-sw";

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO">
      <body className="min-h-screen bg-bege text-carvao antialiased">
        {children}
        <RegistarSW />
      </body>
    </html>
  );
}
