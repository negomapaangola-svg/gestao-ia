export default function Carregando() {
  return (
    <main className="mx-auto max-w-md p-4 md:max-w-3xl" aria-busy="true" aria-live="polite">
      <span className="sr-only">A carregar</span>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-[var(--radius-lg)] border border-cinza bg-[var(--color-disabled-bg)]" />
        ))}
      </div>
    </main>
  );
}
