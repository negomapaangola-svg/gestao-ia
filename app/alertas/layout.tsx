import { exigirContexto } from "@/lib/sessao";
import { PAPEIS_ROTA } from "@/lib/modulos";

// O guarda fica no layout para o redirecionamento acontecer antes do loading.tsx.
export default async function LayoutAlertas({ children }: { children: React.ReactNode }) {
  await exigirContexto([...PAPEIS_ROTA["/alertas"]]);
  return <>{children}</>;
}
