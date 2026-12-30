"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

type Props = React.ComponentProps<typeof Button> & {
  pendente: boolean;
  rotuloPendente: string;
};

const ATRASO_SPINNER_MS = 250;

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      className="animate-[spin_1s_steps(12,end)_infinite] motion-reduce:animate-none"
    >
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="12"
          y1="3"
          x2="12"
          y2="7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity={0.15 + (i / 11) * 0.85}
          transform={`rotate(${i * 30} 12 12)`}
        />
      ))}
    </svg>
  );
}

export function BotaoAcao({ pendente, rotuloPendente, children, disabled, className, ...resto }: Props) {
  const [passouAtraso, setPassouAtraso] = useState(false);

  useEffect(() => {
    if (!pendente) return;
    const t = setTimeout(() => setPassouAtraso(true), ATRASO_SPINNER_MS);
    return () => {
      clearTimeout(t);
      setPassouAtraso(false);
    };
  }, [pendente]);

  return (
    <>
      <Button
        {...resto}
        disabled={disabled || pendente}
        aria-busy={pendente}
        className={cn("active:scale-[0.96] motion-reduce:active:scale-100", pendente && "disabled:opacity-100", className)}
      >
        {pendente && passouAtraso ? <Spinner /> : null}
        {pendente ? rotuloPendente : children}
      </Button>
      <span role="status" className="sr-only">{pendente ? rotuloPendente : ""}</span>
    </>
  );
}
