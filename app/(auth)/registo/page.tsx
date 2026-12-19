import { FormAuth } from "../form-auth";

export default function Registo() {
  return (
    <main className="gia-auth">
      <section className="gia-auth-card" aria-labelledby="registo-title">
        <h1 id="registo-title">Criar conta</h1>
        <FormAuth modo="registar" />
      </section>
    </main>
  );
}
