import Link from "next/link";
import { Plus } from "lucide-react";

export function BotaoNovaVenda() {
  return (
    <div className="fixed inset-x-0 bottom-16 z-30 mx-auto max-w-md px-4 pb-3">
      <Link
        href="/vendas/nova"
        className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-verde text-base font-semibold text-bege active:scale-[0.98]"
      >
        <Plus size={22} /> Nova Venda
      </Link>
    </div>
  );
}
