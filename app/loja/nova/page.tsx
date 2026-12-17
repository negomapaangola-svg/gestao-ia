import { redirect } from "next/navigation";
import { getContexto } from "@/lib/sessao";
import { FormLoja } from "./form-loja";

export default async function NovaLoja() {
  if (await getContexto()) redirect("/");
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-4">
      <h1 className="text-2xl font-semibold">Nova loja</h1>
      <FormLoja />
    </main>
  );
}
