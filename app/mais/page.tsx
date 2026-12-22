import { redirect } from "next/navigation";

// O Mais abre um BottomSheet na barra; esta rota ja nao tem ecra proprio.
export default function Mais() {
  redirect("/");
}
