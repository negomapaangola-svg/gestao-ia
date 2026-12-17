import { cn } from "@/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: "principal" | "secundario" | "perigo";
  fixo?: boolean;
};

export function Button({ variante = "principal", fixo, className, ...props }: Props) {
  const botao = (
    <button
      className={cn(
        "flex h-14 w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-semibold transition active:scale-[0.98] disabled:opacity-50",
        variante === "principal" && "bg-verde text-bege",
        variante === "secundario" && "border border-cinza bg-cinza text-carvao",
        variante === "perigo" && "border border-vermelho bg-bege text-vermelho",
        className,
      )}
      {...props}
    />
  );
  if (!fixo) return botao;
  return <div className="fixed inset-x-0 bottom-16 z-30 mx-auto max-w-md px-4 pb-3">{botao}</div>;
}
