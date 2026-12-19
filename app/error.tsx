"use client";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-md p-4 md:max-w-3xl">
      <div role="alert" className="mt-6 rounded-[var(--radius-lg)] border border-vermelho bg-[var(--color-danger-bg)] p-4">
        <h1 className="text-lg font-semibold text-carvao">Não foi possível carregar</h1>
        <p className="mt-1 text-sm text-carvao">Ocorreu um erro. Os seus dados não foram alterados.</p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-4 h-12 w-full rounded-[var(--radius-md)] bg-verde px-4 text-base font-medium text-branco"
        >
          Tentar de novo
        </button>
      </div>
    </main>
  );
}
