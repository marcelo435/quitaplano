import { describe, expect, test } from 'vitest'
import { progressoDesejo, resumoDesejos } from '@/lib/desejos'

describe('progressoDesejo', () => {
  test('falta e porcentagem guardada', () => {
    expect(progressoDesejo(250000, 50000)).toEqual({ faltaCentavos: 200000, pct: 20 })
  })
  test('nada guardado', () => {
    expect(progressoDesejo(1000, 0)).toEqual({ faltaCentavos: 1000, pct: 0 })
  })
  test('guardado acima do preço não dá falta negativa nem passa de 100%', () => {
    expect(progressoDesejo(1000, 1500)).toEqual({ faltaCentavos: 0, pct: 100 })
  })
  test('porcentagem arredonda para baixo, só chega a 100% quando completa', () => {
    expect(progressoDesejo(1000, 999).pct).toBe(99)
  })
})

describe('resumoDesejos', () => {
  const lista = [
    { preco_centavos: 250000, guardado_centavos: 50000, comprado_em: null },
    { preco_centavos: 100000, guardado_centavos: 120000, comprado_em: null },
    { preco_centavos: 90000, guardado_centavos: 0, comprado_em: '2026-11-20' },
  ]
  test('soma só os que ainda não foram comprados', () => {
    expect(resumoDesejos(lista)).toEqual({ quantidade: 2, precoCentavos: 350000, guardadoCentavos: 150000, faltaCentavos: 200000 })
  })
  test('lista vazia', () => {
    expect(resumoDesejos([])).toEqual({ quantidade: 0, precoCentavos: 0, guardadoCentavos: 0, faltaCentavos: 0 })
  })
})
