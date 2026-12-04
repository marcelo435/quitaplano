import { describe, expect, it, test } from 'vitest'
import { formatBRL, parseValorBRL } from '@/lib/dinheiro'

const norm = (s: string) => s.replace(/ /g, ' ')

describe('formatBRL', () => {
  test('formata centavos em reais', () => {
    expect(norm(formatBRL(123456))).toBe('R$ 1.234,56')
    expect(norm(formatBRL(5))).toBe('R$ 0,05')
  })
})

describe('parseValorBRL', () => {
  it.each([
    ['1.234,56', 123456], ['10,5', 1050], ['10', 1000], ['R$ 25', 2500],
    [' 7,00 ', 700], ['10.50', 1050], ['1.000', 100000], ['0,01', 1],
    ['', null], ['abc', null], ['0', null], ['-5', null], ['1,234', null],
  ] as const)('parseValorBRL(%s)', (txt, esperado) => expect(parseValorBRL(txt)).toBe(esperado))
})
