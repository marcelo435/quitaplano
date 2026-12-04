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

test('recusa caracteres invisíveis que o navegador apaga e viram //site', () => {
  for (const v of ['/\t/mal.com', '/\n/mal.com', '/\r/mal.com', '/\u0000/mal.com', '/\u007f/mal.com']) {
    expect(voltarSeguro(v, '/padrao')).toBe('/padrao')
  }
})

test('mantém busca e âncora do caminho', () => {
  expect(voltarSeguro('/graficos?mes=2026-12#tipo-1', '/')).toBe('/graficos?mes=2026-12#tipo-1')
})

test('recusa caminho que, normalizado, vira //site', () => {
  for (const v of ['/.//mal.com', '/a/..//mal.com', '/%2e//mal.com']) expect(voltarSeguro(v, '/padrao')).toBe('/padrao')
})
