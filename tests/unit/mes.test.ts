import { describe, expect, test } from 'vitest'
import { addMeses, dataPorExtenso, dataValida, mesCurto, mesDeData, mesParaData, nomeMes, opcoesAno, ultimoDiaDoMes } from '@/lib/mes'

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

describe('dataValida', () => {
  test('aceita datas que existem', () => {
    expect(dataValida('2026-12-04')).toBe(true)
    expect(dataValida('2028-02-29')).toBe(true)
  })
  test('recusa dia que o mês não tem', () => {
    expect(dataValida('2026-02-30')).toBe(false)
    expect(dataValida('2027-02-29')).toBe(false)
    expect(dataValida('2026-04-31')).toBe(false)
  })
  test('recusa mês ou dia fora da faixa e formato errado', () => {
    expect(dataValida('2026-13-01')).toBe(false)
    expect(dataValida('2026-00-10')).toBe(false)
    expect(dataValida('2026-05-00')).toBe(false)
    expect(dataValida('04/12/2026')).toBe(false)
    expect(dataValida('')).toBe(false)
  })
})

describe('opcoesAno', () => {
  test('vai de 5 anos antes a 2 depois do ano atual', () => {
    expect(opcoesAno('2026-12', '2026-12')).toEqual([2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028])
  })
  test('inclui o ano do mês escolhido mesmo fora da faixa', () => {
    expect(opcoesAno('2015-03', '2026-12')).toEqual([2015, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028])
  })
})

test('mesCurto mostra mês abreviado e ano com dois dígitos', () => {
  expect(mesCurto('2026-12')).toBe('dez/26')
  expect(mesCurto('2027-03')).toBe('mar/27')
})

test('dataPorExtenso', () => {
  expect(dataPorExtenso('2026-12-04')).toBe('4 de dezembro de 2026')
  expect(dataPorExtenso('2027-03-31')).toBe('31 de março de 2027')
})
