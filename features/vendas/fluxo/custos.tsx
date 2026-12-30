"use client";

import { createContext, useContext, type ReactNode } from "react";

export type CustosMapa = Record<string, number>;

const Ctx = createContext<CustosMapa>({});

export function CustosProvider({ custos, children }: { custos: CustosMapa; children: ReactNode }) {
  return <Ctx.Provider value={custos}>{children}</Ctx.Provider>;
}

export const useCustos = () => useContext(Ctx);
