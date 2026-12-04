import { totaisPorCartao, type ParcelaComInfo } from '@/lib/resumo'
import type { Mes } from '@/lib/mes'
import BarrasRanking from './BarrasRanking'

export default function GraficoPorCartao({ parcelas, mes, fotos }: { parcelas: ParcelaComInfo[]; mes: Mes; fotos: Map<string, string | null> }) {
  const itens = totaisPorCartao(parcelas, mes).map((c) => ({
    chave: c.cartaoId ?? 'fora',
    nome: c.nome,
    totalCentavos: c.totalCentavos,
    fotoUrl: c.cartaoId ? fotos.get(c.cartaoId) ?? null : null,
    icone: c.cartaoId ? ('cartao' as const) : ('dinheiro' as const),
    href: c.cartaoId ? `/cartoes/${c.cartaoId}` : undefined,
  }))
  return <BarrasRanking itens={itens} rotulo="Gasto por cartão" />
}
