import { expect, test } from 'vitest'
import { dimensoesReduzidas } from '@/lib/imagem'

test('dimensoesReduzidas limita o maior lado a 1280', () => {
  expect(dimensoesReduzidas(4000, 3000)).toEqual({ largura: 1280, altura: 960 })
  expect(dimensoesReduzidas(3000, 4000)).toEqual({ largura: 960, altura: 1280 })
  expect(dimensoesReduzidas(800, 600)).toEqual({ largura: 800, altura: 600 })
  expect(dimensoesReduzidas(1281, 1)).toEqual({ largura: 1280, altura: 1 })
})
