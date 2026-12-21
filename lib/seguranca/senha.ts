export const SENHA_MIN = 12;
export const SENHA_MAX = 128;

export type ForcaSenha = "vazia" | "curta" | "boa" | "forte";

export type AvaliacaoSenha = {
  valida: boolean;
  forca: ForcaSenha;
  tamanho: number;
  erro: string | null;
};

// Conta caracteres Unicode, nao unidades UTF-16. Espacos e qualquer simbolo sao aceites.
export function tamanhoSenha(senha: string): number {
  return Array.from(senha).length;
}

export function avaliarSenha(senha: string): AvaliacaoSenha {
  const tamanho = tamanhoSenha(senha);
  if (tamanho === 0) return { valida: false, forca: "vazia", tamanho, erro: null };
  if (tamanho < SENHA_MIN) {
    return { valida: false, forca: "curta", tamanho, erro: `Use pelo menos ${SENHA_MIN} caracteres.` };
  }
  if (tamanho > SENHA_MAX) {
    return { valida: false, forca: "forte", tamanho, erro: `Use no maximo ${SENHA_MAX} caracteres.` };
  }
  return { valida: true, forca: tamanho >= 16 ? "forte" : "boa", tamanho, erro: null };
}
