import { addMeses, mesDeData, ultimoDiaDoMes, type Mes } from './mes'

export const MAX_PARCELAS = 48

export type RegraCartao = { diaFechamento: number; diaVencimento: number }
export type ParcelaGerada = { numero: number; valorCentavos: number; mesReferencia: Mes }
export type CamposParcelamento = {
  valorCentavos: number
  dataCompra: string
  cartaoId: string | null
  numParcelas: number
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
}): ParcelaGerada[] {
  if (!Number.isInteger(i.numParcelas) || i.numParcelas < 1 || i.numParcelas > MAX_PARCELAS) {
    throw new Error(`Número de parcelas deve ser entre 1 e ${MAX_PARCELAS}.`)
  }
  if (!Number.isInteger(i.valorCentavos) || i.valorCentavos < i.numParcelas) {
    throw new Error('Valor pequeno demais para esse número de parcelas.')
  }
  const primeiro = mesPrimeiraParcela(i.dataCompra, i.cartao)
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
    antes.numParcelas !== depois.numParcelas
  )
}

/** Rótulo da parcela: null à vista, "Quitação" na parcela que encerrou o parcelamento, senão "n/N". */
export function rotuloParcela(p: { numero: number; numParcelas: number; encerradoNaParcela: number | null }): string | null {
  if (p.encerradoNaParcela === p.numero) return 'Quitação'
  if (p.numParcelas <= 1) return null
  return `${p.numero}/${p.numParcelas}`
}
