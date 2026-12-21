import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

export function BotaoVoltar({ href, children = "Voltar" }: { href: string; children?: ReactNode }) {
  return (
    <Link href={href} className="inline-flex h-11 w-fit items-center gap-2 rounded-xl pr-3 text-base">
      <ArrowLeft size={22} strokeWidth={1.8} aria-hidden />
      <span>{children}</span>
    </Link>
  );
}
