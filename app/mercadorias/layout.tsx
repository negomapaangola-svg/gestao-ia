import { exigirContexto } from "@/lib/sessao";
import { PAPEIS_ROTA } from "@/lib/modulos";

export default async function LayoutMercadorias({ children }: { children: React.ReactNode }) {
  await exigirContexto([...PAPEIS_ROTA["/mercadorias"]]);
  return <>{children}</>;
}
