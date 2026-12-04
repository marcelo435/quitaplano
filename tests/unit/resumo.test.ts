import { describe, expect, test } from 'vitest'
import { evolucao, rendaDoMes, resumoDoMes, temCategoria, totaisPorCartao, totaisPorCategoria, totaisPorTipo, type ParcelaComInfo } from '@/lib/resumo'

const rendas = [{ mes: '2026-10', valorCentavos: 500000 }, { mes: '2027-01', valorCentavos: 600000 }]
const p = (mes: string, valor: number, tipo: string, cartao: string | null, categoria: string | null = null): ParcelaComInfo => ({
  valorCentavos: valor, mesReferencia: mes, tipoId: tipo, tipoNome: tipo.toUpperCase(),
  cartaoId: cartao, cartaoNome: cartao && cartao.toUpperCase(),
  categoriaId: categoria, categoriaNome: categoria && categoria.toUpperCase(),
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

describe('categorias', () => {
  const comCat = [
    p('2026-12', 1000, 'casa', null, 'moveis'),
    p('2026-12', 400, 'casa', null, 'limpeza'),
    p('2026-12', 2500, 'casa', null, 'moveis'),
    p('2026-12', 700, 'casa', null),
    p('2026-12', 900, 'lazer', null),
    p('2027-01', 9999, 'casa', null, 'moveis'),
  ]
  test('totaisPorCategoria separa tipo e categoria, maior primeiro, só do mês', () =>
    expect(totaisPorCategoria(comCat, '2026-12')).toEqual([
      { chave: 'casa/moveis', nome: 'CASA / MOVEIS', tipoId: 'casa', totalCentavos: 3500 },
      { chave: 'lazer/', nome: 'LAZER', tipoId: 'lazer', totalCentavos: 900 },
      { chave: 'casa/', nome: 'CASA', tipoId: 'casa', totalCentavos: 700 },
      { chave: 'casa/limpeza', nome: 'CASA / LIMPEZA', tipoId: 'casa', totalCentavos: 400 },
    ]))
  test('temCategoria só quando algum gasto do mês tem categoria', () => {
    expect(temCategoria(comCat, '2026-12')).toBe(true)
    expect(temCategoria(parcelas, '2026-12')).toBe(false)
  })
})
