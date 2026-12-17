import { cn } from "@/lib/utils";

type Props = React.InputHTMLAttributes<HTMLInputElement> & { rotulo: string; erro?: string };

export function Input({ rotulo, erro, id, className, ...props }: Props) {
  const inputId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm text-carvao">
        {rotulo}
      </label>
      <input
        id={inputId}
        className={cn(
          "h-12 w-full rounded-xl border bg-bege px-4 text-base text-carvao outline-none focus:border-verde",
          erro ? "border-vermelho" : "border-cinza",
          className,
        )}
        {...props}
      />
      {erro ? <span className="text-sm text-vermelho">{erro}</span> : null}
    </div>
  );
}
