"use client";

import { Skeleton } from "@/design/components/fase3/feedback";

export default function Carregando() {
  return (
    <main className="mx-auto max-w-md p-4 md:max-w-3xl">
      <div className="[&_.gia-skeleton]:grid [&_.gia-skeleton]:gap-3 md:[&_.gia-skeleton]:grid-cols-3 [&_i]:h-24 [&_i]:rounded-2xl [&_i]:border [&_i]:border-cinza [&_i]:bg-[var(--color-disabled-bg)] motion-safe:[&_i]:animate-pulse [&_.gia-sr-only]:sr-only">
        <Skeleton />
      </div>
    </main>
  );
}
