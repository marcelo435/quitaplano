import { totaisPorCategoria, type ParcelaComInfo } from '@/lib/resumo'
import type { Mes } from '@/lib/mes'
import BarrasRanking from './BarrasRanking'

export default function GraficoPorCategoria({ parcelas, mes, fotos }: { parcelas: ParcelaComInfo[]; mes: Mes; fotos: Map<string, string | null> }) {
  const itens = totaisPorCategoria(parcelas, mes).map((c) => ({
    chave: c.chave, nome: c.nome, totalCentavos: c.totalCentavos, fotoUrl: fotos.get(c.tipoId) ?? null,
  }))
  return <BarrasRanking itens={itens} rotulo="Gasto por categoria" />
}
