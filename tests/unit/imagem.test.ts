import { describe, expect, test } from 'vitest'
import { dimensoesReduzidas, fotoParaDescartar } from '@/lib/imagem'

test('dimensoesReduzidas limita o maior lado a 1280', () => {
  expect(dimensoesReduzidas(4000, 3000)).toEqual({ largura: 1280, altura: 960 })
  expect(dimensoesReduzidas(3000, 4000)).toEqual({ largura: 960, altura: 1280 })
  expect(dimensoesReduzidas(800, 600)).toEqual({ largura: 800, altura: 600 })
  expect(dimensoesReduzidas(1281, 1)).toEqual({ largura: 1280, altura: 1 })
})

describe('fotoParaDescartar', () => {
  test('foto enviada nesta edição e depois trocada ou removida é descartada', () => {
    expect(fotoParaDescartar('u/gastos/nova.jpg', 'u/gastos/salva.jpg')).toBe('u/gastos/nova.jpg')
    expect(fotoParaDescartar('u/gastos/nova.jpg', null)).toBe('u/gastos/nova.jpg')
  })
  test('foto já salva no registro fica (o servidor apaga ao salvar)', () => {
    expect(fotoParaDescartar('u/gastos/salva.jpg', 'u/gastos/salva.jpg')).toBeNull()
  })
  test('sem foto, nada a descartar', () => {
    expect(fotoParaDescartar(null, 'u/gastos/salva.jpg')).toBeNull()
  })
})
