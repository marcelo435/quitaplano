import { describe, expect, test } from 'vitest'
import { COR_PADRAO, CORES_SECUNDARIAS, corLegivel, luminancia, normalizarCor } from '@/lib/cor'

describe('normalizarCor', () => {
  test('aceita #rrggbb e devolve minúsculo', () => expect(normalizarCor('#5B9DFF')).toBe('#5b9dff'))
  test('aceita #rgb', () => expect(normalizarCor('#abc')).toBe('#aabbcc'))
  test('recusa o resto', () => {
    for (const v of ['', 'azul', '#12345', '#ggg', 'url(x)', null, undefined, 42]) expect(normalizarCor(v)).toBeNull()
  })
})

describe('corLegivel', () => {
  test('cor clara fica igual', () => expect(corLegivel('#5b9dff')).toBe('#5b9dff'))
  test('cor escura é clareada até ficar legível no fundo escuro', () => {
    const c = corLegivel('#1a1aff')
    expect(c).not.toBe('#1a1aff')
    expect(luminancia(c)).toBeGreaterThanOrEqual(0.3)
  })
  test('preto vira um cinza claro', () => expect(luminancia(corLegivel('#000000'))).toBeGreaterThanOrEqual(0.3))
  test('valor inválido vira a cor padrão', () => expect(corLegivel('javascript:alert(1)')).toBe(COR_PADRAO))
})

test('todas as cores prontas já são legíveis', () => {
  for (const c of CORES_SECUNDARIAS) expect(corLegivel(c.valor)).toBe(c.valor)
})

test('a cor padrão é o Gelo, primeira da lista', () => {
  expect(COR_PADRAO).toBe('#c9d4e2')
  expect(CORES_SECUNDARIAS[0]).toEqual({ nome: 'Gelo', valor: '#c9d4e2' })
})

test('sem cor salva, vale o Gelo', () => expect(corLegivel(undefined)).toBe('#c9d4e2'))

test('o dourado antigo continua disponível', () => {
  expect(CORES_SECUNDARIAS.some((c) => c.nome === 'Dourado' && c.valor === '#e8b84a')).toBe(true)
})
