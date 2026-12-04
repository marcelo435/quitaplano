import { totaisPorTipo, type ParcelaComInfo } from '@/lib/resumo'
import type { Mes } from '@/lib/mes'
import BarrasRanking from './BarrasRanking'

type Props = {
  parcelas: ParcelaComInfo[]
  mes: Mes
  fotos: Map<string, string | null>
  /** Página onde ficam os gráficos de cada tipo ('' = esta mesma página). */
  paginaGraficos?: string
}

/** Ranking do mês; tocar num tipo leva ao gráfico dele em "Cada tipo". */
export default function GraficoPorTipo({ parcelas, mes, fotos, paginaGraficos = '' }: Props) {
  const itens = totaisPorTipo(parcelas, mes).map((t) => ({
    chave: t.tipoId, nome: t.nome, totalCentavos: t.totalCentavos, fotoUrl: fotos.get(t.tipoId) ?? null, href: `${paginaGraficos}#tipo-${t.tipoId}`,
  }))
  return <BarrasRanking itens={itens} rotulo="Gasto por tipo" />
}
