import { describe, expect, test } from 'vitest'
import { evolucao, rendaDoMes, resumoDoMes, totaisPorCartao, totaisPorTipo, type ParcelaComInfo } from '@/lib/resumo'

const rendas = [{ mes: '2026-10', valorCentavos: 500000 }, { mes: '2027-01', valorCentavos: 600000 }]
const p = (mes: string, valor: number, tipo: string, cartao: string | null): ParcelaComInfo => ({
  valorCentavos: valor, mesReferencia: mes, tipoId: tipo, tipoNome: tipo.toUpperCase(),
  cartaoId: cartao, cartaoNome: cartao && cartao.toUpperCase(),
})
const parcelas = [p('2026-12', 1000, 'm', 'nu'), p('2026-12', 3000, 'g', null), p('2026-12', 500, 'm', null), p('2027-01', 999, 'm', 'nu')]

describe('resumo', () => {
  test('rendaDoMes usa o registro mais recente até o mês', () => {
    expect(rendaDoMes(rendas, '2026-09')).toBe(0)
    expect(rendaDoMes(rendas, '2026-12')).toBe(500000)
    expect(rendaDoMes(rendas, '2027-03')).toBe(600000)
  })
  test('resumoDoMes', () =>
    expect(resumoDoMes(parcelas, rendas, '2026-12')).toEqual({ rendaCentavos: 500000, gastoCentavos: 4500, sobraCentavos: 495500 }))
  test('totaisPorTipo em ordem decrescente', () =>
    expect(totaisPorTipo(parcelas, '2026-12')).toEqual([
      { tipoId: 'g', nome: 'G', totalCentavos: 3000 },
      { tipoId: 'm', nome: 'M', totalCentavos: 1500 },
    ]))
  test('totaisPorCartao com fora do cartão', () =>
    expect(totaisPorCartao(parcelas, '2026-12')).toEqual([
      { cartaoId: null, nome: 'Fora do cartão', totalCentavos: 3500 },
      { cartaoId: 'nu', nome: 'NU', totalCentavos: 1000 },
    ]))
  test('evolucao por mês', () =>
    expect(evolucao(parcelas, rendas, ['2026-12', '2027-01'])).toEqual([
      { mes: '2026-12', gastoCentavos: 4500, rendaCentavos: 500000 },
      { mes: '2027-01', gastoCentavos: 999, rendaCentavos: 600000 },
    ]))
})
