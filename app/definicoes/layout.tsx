import { exigirContexto } from "@/lib/sessao";
import { PAPEIS_ROTA } from "@/lib/modulos";

export default async function LayoutDefinicoes({ children }: { children: React.ReactNode }) {
  await exigirContexto([...PAPEIS_ROTA["/definicoes"]]);
  return <>{children}</>;
}
