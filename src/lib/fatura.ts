import { addMeses, mesDeData, ultimoDiaDoMes, type Mes } from './mes'

export const MAX_PARCELAS = 48

export type RegraCartao = { diaFechamento: number; diaVencimento: number }
export type ParcelaGerada = { numero: number; valorCentavos: number; mesReferencia: Mes }
export type CamposParcelamento = {
  valorCentavos: number
  dataCompra: string
  cartaoId: string | null
  numParcelas: number
  /** Parcela que cai no mês da data informada (1 = compra nova). */
  parcelaInicial: number
}

/**
 * Mês em que a 1ª parcela pesa no orçamento.
 * No cartão: o mês de vencimento da fatura em que a compra entra.
 * Fora do cartão: o mês da compra.
 */
export function mesPrimeiraParcela(dataCompra: string, cartao: RegraCartao | null): Mes {
  const mesCompra = mesDeData(dataCompra)
  if (!cartao) return mesCompra

  const dia = Number(dataCompra.slice(8, 10))
  const fechamentoEfetivo = Math.min(cartao.diaFechamento, ultimoDiaDoMes(mesCompra))
  const mesFechamento = dia <= fechamentoEfetivo ? mesCompra : addMeses(mesCompra, 1)
  return cartao.diaVencimento > cartao.diaFechamento ? mesFechamento : addMeses(mesFechamento, 1)
}

export function dividirValor(totalCentavos: number, n: number): number[] {
  const base = Math.floor(totalCentavos / n)
  const valores = Array.from({ length: n }, () => base)
  valores[0] += totalCentavos - base * n
  return valores
}

export function gerarParcelas(i: {
  valorCentavos: number
  dataCompra: string
  numParcelas: number
  cartao: RegraCartao | null
  /** Para parcelamentos já em andamento: a parcela que cai no mês da data. As anteriores vão para os meses de antes. */
  parcelaInicial?: number
}): ParcelaGerada[] {
  const parcelaInicial = i.parcelaInicial ?? 1
  if (!Number.isInteger(i.numParcelas) || i.numParcelas < 1 || i.numParcelas > MAX_PARCELAS) {
    throw new Error(`Número de parcelas deve ser entre 1 e ${MAX_PARCELAS}.`)
  }
  if (!Number.isInteger(i.valorCentavos) || i.valorCentavos < i.numParcelas) {
    throw new Error('Valor pequeno demais para esse número de parcelas.')
  }
  if (!Number.isInteger(parcelaInicial) || parcelaInicial < 1 || parcelaInicial > i.numParcelas) {
    throw new Error(`A parcela atual deve ser entre 1 e ${i.numParcelas}.`)
  }
  const primeiro = addMeses(mesPrimeiraParcela(i.dataCompra, i.cartao), 1 - parcelaInicial)
  return dividirValor(i.valorCentavos, i.numParcelas).map((valorCentavos, idx) => ({
    numero: idx + 1,
    valorCentavos,
    mesReferencia: addMeses(primeiro, idx),
  }))
}

export function precisaRegerarParcelas(antes: CamposParcelamento, depois: CamposParcelamento): boolean {
  return (
    antes.valorCentavos !== depois.valorCentavos ||
    antes.dataCompra !== depois.dataCompra ||
    antes.cartaoId !== depois.cartaoId ||
    antes.numParcelas !== depois.numParcelas ||
    antes.parcelaInicial !== depois.parcelaInicial
  )
}

/** Rótulo da parcela: null à vista, "Quitação" na parcela que encerrou o parcelamento, senão "n/N". */
export function rotuloParcela(p: { numero: number; numParcelas: number; encerradoNaParcela: number | null }): string | null {
  if (p.encerradoNaParcela === p.numero) return 'Quitação'
  if (p.numParcelas <= 1) return null
  return `${p.numero}/${p.numParcelas}`
}

export type SituacaoParcelamento = {
  /** Número da parcela que cai no mês, ou null se nenhuma cai nele. */
  atual: number | null
  /** Parcelas de meses anteriores. */
  pagas: number
  /** Parcelas do mês em diante. */
  restantes: number
  /** Soma das parcelas do mês em diante. */
  faltaCentavos: number
  primeiroMes: Mes
  ultimoMes: Mes
}

/** Em que ponto um parcelamento está num mês. Espera ao menos uma parcela. */
export function situacaoParcelamento(parcelas: { numero: number; valorCentavos: number; mesReferencia: Mes }[], mes: Mes): SituacaoParcelamento {
  const ordenadas = [...parcelas].sort((a, b) => a.numero - b.numero)
  const daqui = ordenadas.filter((p) => p.mesReferencia >= mes)
  return {
    atual: ordenadas.find((p) => p.mesReferencia === mes)?.numero ?? null,
    pagas: ordenadas.length - daqui.length,
    restantes: daqui.length,
    faltaCentavos: daqui.reduce((s, p) => s + p.valorCentavos, 0),
    primeiroMes: ordenadas[0].mesReferencia,
    ultimoMes: ordenadas[ordenadas.length - 1].mesReferencia,
  }
}
