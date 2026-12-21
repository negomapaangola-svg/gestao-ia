import type { ReactNode } from "react";
import { AvisosProvider } from "@/components/ui/aviso-topo";

export default function LayoutUtilizadores({ children }: { children: ReactNode }) {
  return <AvisosProvider>{children}</AvisosProvider>;
}
