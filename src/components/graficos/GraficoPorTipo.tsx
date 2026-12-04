import { totaisPorTipo, type ParcelaComInfo } from '@/lib/resumo'
import type { Mes } from '@/lib/mes'
import BarrasRanking from './BarrasRanking'

export default function GraficoPorTipo({ parcelas, mes, fotos }: { parcelas: ParcelaComInfo[]; mes: Mes; fotos: Map<string, string | null> }) {
  const itens = totaisPorTipo(parcelas, mes).map((t) => ({
    chave: t.tipoId, nome: t.nome, totalCentavos: t.totalCentavos, fotoUrl: fotos.get(t.tipoId) ?? null,
  }))
  return <BarrasRanking itens={itens} rotulo="Gasto por tipo" />
}
