// Dados do criador num so ficheiro: mudar aqui nao toca nos componentes.
export const CRIADOR = {
  titulo: "Criador do Gestão IA",
  nome: "Fred Tomás",
  whatsappExibido: "+244 957 319 936",
  whatsappNumero: "244957319936",
  mensagem:
    "Parabéns por gerir a sua loja com organização. Tem uma ideia para melhorar o Gestão IA? Escreva diretamente ao criador pelo WhatsApp.",
  mensagemWhatsApp: "Olá Fred, sou utilizador do Gestão IA e tenho uma sugestão:",
  botaoPrincipal: "Falar no WhatsApp",
  botaoSecundario: "Fechar",
  cookiePendente: "gia_criador",
  chaveSessao: "gia_criador_pendente",
  // Cores exclusivas deste modal (decisao do Dono, 2026-12-24). Nao alteram os tokens da identidade.
  cores: { fundo: "#F5F0E8", texto: "#1E1E1E", acao: "#0E9A6B", borda: "#E8E2D6" },
} as const;

export const ROTAS_SEM_MODAL = ["/login", "/registo", "/acesso-suspenso", "/trocar-palavra-passe"];

export function rotaPermiteModal(pathname: string): boolean {
  return !ROTAS_SEM_MODAL.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

export function linkWhatsApp(numero: string = CRIADOR.whatsappNumero, texto: string = CRIADOR.mensagemWhatsApp): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
