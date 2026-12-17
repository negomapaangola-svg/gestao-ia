import { exigirContexto } from "@/lib/sessao";

export default async function Caixa() {
  await exigirContexto(["dono", "caixa"]);
  return (
    <main className="mx-auto max-w-md p-4">
      <h1 className="text-xl font-semibold">Caixa</h1>
    </main>
  );
}
