import React from 'react';

export type IconName =
  | 'dashboard' | 'vendas' | 'mercadorias' | 'clientes' | 'caixa' | 'relatorios' | 'definicoes'
  | 'adicionar' | 'procurar' | 'editar' | 'apagar' | 'guardar' | 'fechar' | 'voltar' | 'ver-mais'
  | 'filtrar' | 'partilhar' | 'imprimir' | 'atualizar' | 'dinheiro' | 'tpa' | 'transferencia'
  | 'fiado' | 'troco' | 'entrada' | 'saida' | 'sucesso' | 'alerta' | 'erro' | 'informacao'
  | 'relogio' | 'cadeado';

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  label?: string;
  decorative?: boolean;
  spriteUrl?: string;
}

/** Ícone baseado no sprite da Fase 1. Se for a única indicação de uma ação, forneça label. */
export function Icon({ name, label, decorative = !label, spriteUrl = '/design/icons/sprite.svg', ...props }: IconProps) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : label}
      focusable="false"
    >
      <use href={`${spriteUrl}#${name}`} />
    </svg>
  );
}
