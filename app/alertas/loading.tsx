import { Esqueleto } from "@/components/ui/esqueleto";

export default function CarregarAlertas() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-4 md:max-w-3xl" aria-busy="true" aria-label="A carregar">
      <Esqueleto className="h-6" />
      <Esqueleto className="h-40" />
    </main>
  );
}
