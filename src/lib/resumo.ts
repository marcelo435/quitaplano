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

export type TipoComCategorias = { id: string; nome: string; categorias: { id: string; nome: string }[] }
export type PontoSerie = { mes: Mes; totalCentavos: number }
export type SerieCategoria = { chave: string; nome: string; totalCentavos: number; pontos: PontoSerie[] }
export type SerieTipo = { tipoId: string; nome: string; totalCentavos: number; pontos: PontoSerie[]; categorias: SerieCategoria[] }

export const SEM_CATEGORIA = 'Sem categoria'

const porTotal = <T extends { totalCentavos: number; nome: string }>(a: T, b: T) =>
  b.totalCentavos - a.totalCentavos || a.nome.localeCompare(b.nome, 'pt-BR')

/**
 * Uma série mês a mês para cada tipo e, dentro dele, para cada categoria (todas, mesmo sem gasto no período).
 * Gastos sem categoria num tipo que tem categorias entram em "Sem categoria". Maior total primeiro.
 */
export function seriesPorTipo(parcelas: ParcelaComInfo[], tipos: TipoComCategorias[], meses: Mes[]): SerieTipo[] {
  const posicao = new Map(meses.map((m, i) => [m, i]))
  const zerada = () => meses.map(() => 0)
  type Acc = { nome: string; valores: number[] }
  const grupos = new Map<string, Acc & { categorias: Map<string, Acc> }>()
  const tipo = (id: string, nome: string) => {
    let t = grupos.get(id)
    if (!t) grupos.set(id, (t = { nome, valores: zerada(), categorias: new Map() }))
    return t
  }
  const categoria = (t: Acc & { categorias: Map<string, Acc> }, chave: string, nome: string) => {
    let c = t.categorias.get(chave)
    if (!c) t.categorias.set(chave, (c = { nome, valores: zerada() }))
    return c
  }

  for (const t of tipos) {
    const g = tipo(t.id, t.nome)
    for (const c of t.categorias) categoria(g, c.id, c.nome)
  }
  const semCategoria = new Map<string, number[]>()
  for (const p of parcelas) {
    const i = posicao.get(p.mesReferencia)
    if (i === undefined) continue
    const g = tipo(p.tipoId, p.tipoNome)
    g.valores[i] += p.valorCentavos
    if (p.categoriaId) categoria(g, p.categoriaId, p.categoriaNome ?? '').valores[i] += p.valorCentavos
    else {
      const v = semCategoria.get(p.tipoId) ?? zerada()
      v[i] += p.valorCentavos
      semCategoria.set(p.tipoId, v)
    }
  }

  const serie = (valores: number[]) => ({
    totalCentavos: valores.reduce((s, v) => s + v, 0),
    pontos: meses.map((mes, i) => ({ mes, totalCentavos: valores[i] })),
  })
  return [...grupos.entries()]
    .map(([tipoId, g]) => {
      const categorias: SerieCategoria[] = [...g.categorias.entries()].map(([chave, c]) => ({ chave, nome: c.nome, ...serie(c.valores) }))
      const sem = semCategoria.get(tipoId)
      if (categorias.length && sem) categorias.push({ chave: `${tipoId}/`, nome: SEM_CATEGORIA, ...serie(sem) })
      return { tipoId, nome: g.nome, ...serie(g.valores), categorias: categorias.sort(porTotal) }
    })
    .sort(porTotal)
}
