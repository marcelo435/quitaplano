import { describe, expect, test } from 'vitest'
import { dividirValor, gerarParcelas, mesPrimeiraParcela, precisaRegerarParcelas, rotuloParcela, situacaoParcelamento } from '@/lib/fatura'

const nubank = { diaFechamento: 10, diaVencimento: 17 }
const fecha25 = { diaFechamento: 25, diaVencimento: 5 }
const fecha31 = { diaFechamento: 31, diaVencimento: 10 }

describe('mesPrimeiraParcela', () => {
  test('compra no dia do fechamento entra na fatura do mês', () =>
    expect(mesPrimeiraParcela('2026-12-10', nubank)).toBe('2026-12'))
  test('compra após fechamento vai para o mês seguinte', () =>
    expect(mesPrimeiraParcela('2026-12-11', nubank)).toBe('2027-01'))
  test('vence no ano seguinte', () => {
    expect(mesPrimeiraParcela('2026-12-20', fecha25)).toBe('2027-01')
    expect(mesPrimeiraParcela('2026-12-26', fecha25)).toBe('2027-02')
  })
  test('fecha 31 em fevereiro', () =>
    expect(mesPrimeiraParcela('2027-02-28', fecha31)).toBe('2027-03'))
  test('fecha 31 em novembro', () =>
    expect(mesPrimeiraParcela('2026-11-30', fecha31)).toBe('2026-12'))
  test('vencimento igual ao fechamento conta como mês seguinte', () =>
    expect(mesPrimeiraParcela('2026-12-01', { diaFechamento: 10, diaVencimento: 10 })).toBe('2027-01'))
  test('fora do cartão usa o mês da compra', () =>
    expect(mesPrimeiraParcela('2026-12-15', null)).toBe('2026-12'))
})

describe('dividirValor', () => {
  test('resto vai para a primeira parcela', () => {
    expect(dividirValor(10000, 3)).toEqual([3334, 3333, 3333])
    expect(dividirValor(100, 3)).toEqual([34, 33, 33])
    expect(dividirValor(500, 1)).toEqual([500])
    expect(dividirValor(1000, 4)).toEqual([250, 250, 250, 250])
  })
})

describe('gerarParcelas', () => {
  test('no cartão', () =>
    expect(gerarParcelas({ valorCentavos: 10000, dataCompra: '2026-11-20', numParcelas: 3, cartao: nubank })).toEqual([
      { numero: 1, valorCentavos: 3334, mesReferencia: '2026-12' },
      { numero: 2, valorCentavos: 3333, mesReferencia: '2027-01' },
      { numero: 3, valorCentavos: 3333, mesReferencia: '2027-02' },
    ]))
  test('fora do cartão', () =>
    expect(gerarParcelas({ valorCentavos: 2000, dataCompra: '2026-12-31', numParcelas: 2, cartao: null })
      .map(p => p.mesReferencia)).toEqual(['2026-12', '2027-01']))
  test('rejeita valor menor que parcelas', () =>
    expect(() => gerarParcelas({ valorCentavos: 2, dataCompra: '2026-12-01', numParcelas: 3, cartao: null })).toThrow())
  test('parcela atual 3: a 3ª cai no mês da data e as anteriores nos meses de antes', () =>
    expect(gerarParcelas({ valorCentavos: 10000, dataCompra: '2026-12-04', numParcelas: 4, cartao: nubank, parcelaInicial: 3 })).toEqual([
      { numero: 1, valorCentavos: 2500, mesReferencia: '2026-10' },
      { numero: 2, valorCentavos: 2500, mesReferencia: '2026-11' },
      { numero: 3, valorCentavos: 2500, mesReferencia: '2026-12' },
      { numero: 4, valorCentavos: 2500, mesReferencia: '2027-01' },
    ]))
  test('parcela atual respeita o fechamento do cartão', () =>
    expect(gerarParcelas({ valorCentavos: 3000, dataCompra: '2026-12-11', numParcelas: 3, cartao: nubank, parcelaInicial: 2 })
      .map(p => p.mesReferencia)).toEqual(['2026-12', '2027-01', '2027-02']))
  test('parcela atual pode ser a última', () => {
    const meses = gerarParcelas({ valorCentavos: 1200, dataCompra: '2026-03-15', numParcelas: 12, cartao: null, parcelaInicial: 12 })
      .map(p => p.mesReferencia)
    expect([meses[0], meses[11]]).toEqual(['2025-04', '2026-03'])
  })
  test('rejeita parcela atual fora de 1..parcelas', () => {
    expect(() => gerarParcelas({ valorCentavos: 1000, dataCompra: '2026-12-01', numParcelas: 3, cartao: null, parcelaInicial: 0 })).toThrow()
    expect(() => gerarParcelas({ valorCentavos: 1000, dataCompra: '2026-12-01', numParcelas: 3, cartao: null, parcelaInicial: 4 })).toThrow()
    expect(() => gerarParcelas({ valorCentavos: 1000, dataCompra: '2026-12-01', numParcelas: 3, cartao: null, parcelaInicial: 1.5 })).toThrow()
  })
  test('rejeita parcelas fora de 1..48', () => {
    expect(() => gerarParcelas({ valorCentavos: 1000, dataCompra: '2026-12-01', numParcelas: 0, cartao: null })).toThrow()
    expect(() => gerarParcelas({ valorCentavos: 1000, dataCompra: '2026-12-01', numParcelas: 49, cartao: null })).toThrow()
  })
})

describe('precisaRegerarParcelas', () => {
  const base = { valorCentavos: 1000, dataCompra: '2026-12-01', cartaoId: 'a' as string | null, numParcelas: 2, parcelaInicial: 1 }
  test('só quando muda valor, data, cartão, parcelas ou parcela atual', () => {
    expect(precisaRegerarParcelas(base, { ...base, parcelaInicial: 2 })).toBe(true)
    expect(precisaRegerarParcelas(base, { ...base })).toBe(false)
    expect(precisaRegerarParcelas(base, { ...base, valorCentavos: 1001 })).toBe(true)
    expect(precisaRegerarParcelas(base, { ...base, dataCompra: '2026-12-02' })).toBe(true)
    expect(precisaRegerarParcelas(base, { ...base, cartaoId: null })).toBe(true)
    expect(precisaRegerarParcelas(base, { ...base, numParcelas: 3 })).toBe(true)
  })
})

describe('rotuloParcela', () => {
  test('à vista não tem rótulo', () => {
    expect(rotuloParcela({ numero: 1, numParcelas: 1, encerradoNaParcela: null })).toBeNull()
  })
  test('parcela comum mostra número/total', () => {
    expect(rotuloParcela({ numero: 3, numParcelas: 10, encerradoNaParcela: null })).toBe('3/10')
  })
  test('parcela anterior ao encerramento continua número/total', () => {
    expect(rotuloParcela({ numero: 3, numParcelas: 10, encerradoNaParcela: 4 })).toBe('3/10')
  })
  test('parcela no número do encerramento é a quitação', () => {
    expect(rotuloParcela({ numero: 4, numParcelas: 10, encerradoNaParcela: 4 })).toBe('Quitação')
  })
})

describe('situacaoParcelamento', () => {
  const parcelas = [
    { numero: 1, valorCentavos: 3400, mesReferencia: '2026-10' },
    { numero: 2, valorCentavos: 3300, mesReferencia: '2026-11' },
    { numero: 3, valorCentavos: 3300, mesReferencia: '2026-12' },
  ]
  test('no meio: mostra a parcela do mês e quanto falta contando com ela', () =>
    expect(situacaoParcelamento(parcelas, '2026-11')).toEqual({
      atual: 2, pagas: 1, restantes: 2, faltaCentavos: 6600, primeiroMes: '2026-10', ultimoMes: '2026-12',
    }))
  test('antes de começar: nada pago, sem parcela no mês', () =>
    expect(situacaoParcelamento(parcelas, '2026-09')).toMatchObject({ atual: null, pagas: 0, restantes: 3, faltaCentavos: 10000 }))
  test('depois de terminar: tudo pago', () =>
    expect(situacaoParcelamento(parcelas, '2027-01')).toMatchObject({ atual: null, pagas: 3, restantes: 0, faltaCentavos: 0 }))
  test('ignora a ordem de entrada', () =>
    expect(situacaoParcelamento([...parcelas].reverse(), '2026-12')).toMatchObject({ atual: 3, primeiroMes: '2026-10', ultimoMes: '2026-12' }))
})
