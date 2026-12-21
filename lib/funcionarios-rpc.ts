export type ResultadoRpc = { data: unknown; error: { message: string } | null };

export type EstadoCriar = { erro?: string; ok?: boolean; id?: string } | undefined;

export async function chamarRpc(supabase: unknown, fn: string, args: Record<string, unknown> = {}): Promise<ResultadoRpc> {
  const cliente = supabase as { rpc: (f: string, a: Record<string, unknown>) => PromiseLike<ResultadoRpc> };
  return await cliente.rpc(fn, args);
}
