import { describe, expect, test } from 'vitest'
import { addMeses, mesDeData, mesParaData, nomeMes, ultimoDiaDoMes } from '@/lib/mes'

describe('mes', () => {
  test('mesDeData', () => expect(mesDeData('2026-12-04')).toBe('2026-12'))
  test('addMeses', () => {
    expect(addMeses('2026-12', 1)).toBe('2027-01')
    expect(addMeses('2027-01', -1)).toBe('2026-12')
    expect(addMeses('2026-11', 14)).toBe('2028-01')
  })
  test('mesParaData', () => expect(mesParaData('2026-03')).toBe('2026-03-01'))
  test('ultimoDiaDoMes', () => {
    expect(ultimoDiaDoMes('2027-02')).toBe(28)
    expect(ultimoDiaDoMes('2028-02')).toBe(29)
    expect(ultimoDiaDoMes('2026-11')).toBe(30)
  })
  test('nomeMes', () => expect(nomeMes('2026-12')).toBe('dezembro de 2026'))
})
