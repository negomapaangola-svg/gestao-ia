"use client";

import { ErrorState } from "@/components/ui/estados";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-md p-4 md:max-w-3xl">
      <ErrorState retry={() => reset()} />
    </main>
  );
}
