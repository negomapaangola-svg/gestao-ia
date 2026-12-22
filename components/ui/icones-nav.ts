import { Bell, BarChart3, Home, LayoutGrid, LogIn, Package, Settings, ShoppingCart, User, UserCog, Users, Wallet } from "lucide-react";
import type { IconeNav } from "@/lib/modulos";

export const ICONES_NAV = {
  inicio: Home,
  vendas: ShoppingCart,
  mercadorias: Package,
  alertas: Bell,
  mais: LayoutGrid,
  caixa: Wallet,
  relatorios: BarChart3,
  clientes: Users,
  funcionarios: UserCog,
  definicoes: Settings,
  perfil: User,
  entrada: LogIn,
} satisfies Record<IconeNav, typeof Home>;
