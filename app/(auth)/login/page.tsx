import Image from "next/image";
import { FormAuth } from "../form-auth";

export default function Login() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-4">
      <Image src="/logo-completo.svg" alt="Gestão IA" width={186} height={72} unoptimized priority />
      <h1 className="text-2xl font-semibold">Entrar</h1>
      <FormAuth modo="entrar" />
    </main>
  );
}
