import type { Mes } from './mes'

export type ParcelaComInfo = {
  valorCentavos: number
  mesReferencia: Mes
  tipoId: string
  tipoNome: string
  cartaoId: string | null
  cartaoNome: string | null
  categoriaId: string | null
  categoriaNome: string | null
}
export type Renda = { mes: Mes; valorCentavos: number }

export const FORA_DO_CARTAO = 'Fora do cartão'

/** Renda vale a partir do mês informado até a próxima mudança. */
export function rendaDoMes(rendas: Renda[], mes: Mes): number {
  let melhor: Renda | null = null
  for (const r of rendas) if (r.mes <= mes && (!melhor || r.mes > melhor.mes)) melhor = r
  return melhor?.valorCentavos ?? 0
}

function doMes(parcelas: ParcelaComInfo[], mes: Mes) {
  return parcelas.filter((p) => p.mesReferencia === mes)
}

export function resumoDoMes(parcelas: ParcelaComInfo[], rendas: Renda[], mes: Mes) {
  const rendaCentavos = rendaDoMes(rendas, mes)
  const gastoCentavos = doMes(parcelas, mes).reduce((s, p) => s + p.valorCentavos, 0)
  return { rendaCentavos, gastoCentavos, sobraCentavos: rendaCentavos - gastoCentavos }
}

function agrupar<K>(itens: ParcelaComInfo[], chave: (p: ParcelaComInfo) => K, nome: (p: ParcelaComInfo) => string) {
  const mapa = new Map<K, { chave: K; nome: string; totalCentavos: number }>()
  for (const p of itens) {
    const k = chave(p)
    const g = mapa.get(k) ?? { chave: k, nome: nome(p), totalCentavos: 0 }
    g.totalCentavos += p.valorCentavos
    mapa.set(k, g)
  }
  return [...mapa.values()].sort((a, b) => b.totalCentavos - a.totalCentavos)
}

export function totaisPorTipo(parcelas: ParcelaComInfo[], mes: Mes) {
  return agrupar(doMes(parcelas, mes), (p) => p.tipoId, (p) => p.tipoNome)
    .map((g) => ({ tipoId: g.chave, nome: g.nome, totalCentavos: g.totalCentavos }))
}

export function totaisPorCartao(parcelas: ParcelaComInfo[], mes: Mes) {
  return agrupar(doMes(parcelas, mes), (p) => p.cartaoId, (p) => p.cartaoNome ?? FORA_DO_CARTAO)
    .map((g) => ({ cartaoId: g.chave, nome: g.nome, totalCentavos: g.totalCentavos }))
}

/** Totais do mês por tipo + categoria ("Casa / Móveis"); gastos sem categoria ficam só com o nome do tipo. */
export function totaisPorCategoria(parcelas: ParcelaComInfo[], mes: Mes) {
  return agrupar(
    doMes(parcelas, mes),
    (p) => `${p.tipoId}/${p.categoriaId ?? ''}`,
    (p) => (p.categoriaNome ? `${p.tipoNome} / ${p.categoriaNome}` : p.tipoNome),
  ).map((g) => ({ chave: g.chave, nome: g.nome, tipoId: g.chave.slice(0, g.chave.indexOf('/')), totalCentavos: g.totalCentavos }))
}

export function temCategoria(parcelas: ParcelaComInfo[], mes: Mes) {
  return doMes(parcelas, mes).some((p) => p.categoriaId)
}

export function evolucao(parcelas: ParcelaComInfo[], rendas: Renda[], meses: Mes[]) {
  return meses.map((mes) => ({
    mes,
    gastoCentavos: doMes(parcelas, mes).reduce((s, p) => s + p.valorCentavos, 0),
    rendaCentavos: rendaDoMes(rendas, mes),
  }))
}
