// Tipos gerados com generate_typescript_types (subconjunto da Sessao C).
export type Unidade = 'pcs' | 'kg' | 'ltrs'
export type MetodoPagamento = 'dinheiro' | 'tpa' | 'transferencia' | 'fiado'

export type Cliente = { id: string; loja_id: string; nome: string; telefone: string | null; criado_em: string }
export type Venda = { id: string; loja_id: string; cliente_id: string | null; total: number; criado_por: string; criado_em: string }
export type ItemVenda = { id: string; loja_id: string; venda_id: string; produto_id: string; armazem_id: string; quantidade: number; preco_unitario: number }
export type PagamentoVenda = { id: string; loja_id: string; venda_id: string; metodo: MetodoPagamento; valor: number }
export type CaixaMovimento = { id: string; loja_id: string; tipo: 'entrada' | 'saida'; metodo: 'dinheiro' | 'tpa' | 'transferencia' | null; valor: number; descricao: string | null; venda_id: string | null; criado_em: string }

export type ProdutoVenda = { id: string | null; loja_id: string | null; nome: string | null; unidade: string | null; preco_venda: number | null; validade: string | null; ativo: boolean | null; armazem_id: string | null; quantidade: number | null }

export type ConfirmarVendaArgs = { p_loja: string; p_itens: { produto_id: string; armazem_id: string; quantidade: number }[]; p_pagamentos: { metodo: MetodoPagamento; valor: number }[]; p_cliente?: string }
export type ConfirmarVendaResultado = { venda_id: string; total: number; troco: number; fiado: number }
