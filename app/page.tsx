import { exigirContexto } from "@/lib/sessao";

export default async function Inicio() {
  await exigirContexto();
  return (
    <main className="mx-auto max-w-md p-4">
      <h1 className="text-xl font-semibold">Início</h1>
    </main>
  );
}
