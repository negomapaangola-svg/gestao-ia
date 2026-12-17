"use client";
import { useFormStatus } from "react-dom";
import { Button } from "./button";

type Props = { children: React.ReactNode; variante?: "principal" | "secundario" | "perigo"; className?: string };

export function BotaoSubmit({ children, variante, className }: Props) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variante={variante} className={className} disabled={pending}>
      {children}
    </Button>
  );
}
