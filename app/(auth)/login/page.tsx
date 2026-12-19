import Image from "next/image";
import { FormAuth } from "../form-auth";

export default function Login() {
  return (
    <main className="gia-auth">
      <section className="gia-auth-card" aria-labelledby="login-title">
        <Image src="/logo-completo.svg" alt="Gestão IA" width={186} height={72} unoptimized priority />
        <h1 id="login-title">Entrar</h1>
        <FormAuth modo="entrar" />
      </section>
    </main>
  );
}
