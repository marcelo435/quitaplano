import { expect, test } from 'vitest'
import { voltarSeguro } from '@/lib/navegacao'

test('aceita caminho interno', () => {
  expect(voltarSeguro('/?mes=2026-12', '/')).toBe('/?mes=2026-12')
  expect(voltarSeguro('/cartoes/abc', '/')).toBe('/cartoes/abc')
})

test('recusa endereço de fora e valores estranhos', () => {
  for (const v of ['https://mal.com', '//mal.com', '/\\mal.com', 'javascript:alert(1)', '', undefined, ['/a', '/b'], 'cartoes']) {
    expect(voltarSeguro(v, '/padrao')).toBe('/padrao')
  }
})
