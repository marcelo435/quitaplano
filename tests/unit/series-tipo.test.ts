import { expect, test } from 'vitest'
import { seriesPorTipo, type ParcelaComInfo } from '@/lib/resumo'

const p = (mes: string, valor: number, tipo: string, categoria: string | null = null): ParcelaComInfo => ({
  valorCentavos: valor, mesReferencia: mes, tipoId: tipo, tipoNome: tipo.toUpperCase(),
  cartaoId: null, cartaoNome: null, categoriaId: categoria, categoriaNome: categoria && categoria.toUpperCase(),
})
const meses = ['2026-10', '2026-11', '2026-12']
const tipos = [
  { id: 'casa', nome: 'Casa', categorias: [{ id: 'moveis', nome: 'Móveis' }, { id: 'luz', nome: 'Luz' }] },
  { id: 'lazer', nome: 'Lazer', categorias: [] },
  { id: 'pet', nome: 'Pet', categorias: [{ id: 'racao', nome: 'Ração' }] },
]

test('cria uma série por tipo, mês a mês, mesmo sem gastos', () => {
  const s = seriesPorTipo([p('2026-11', 500, 'lazer'), p('2026-12', 300, 'lazer')], tipos, meses)
  expect(s.map((t) => t.tipoId)).toEqual(['lazer', 'casa', 'pet'])
  expect(s[0]).toMatchObject({ nome: 'Lazer', totalCentavos: 800, categorias: [] })
  expect(s[0].pontos).toEqual([
    { mes: '2026-10', totalCentavos: 0 }, { mes: '2026-11', totalCentavos: 500 }, { mes: '2026-12', totalCentavos: 300 },
  ])
  expect(s[1].pontos.every((x) => x.totalCentavos === 0)).toBe(true)
})

test('cria uma série para cada categoria do tipo, inclusive as sem gasto', () => {
  const s = seriesPorTipo([p('2026-10', 100, 'casa', 'luz'), p('2026-12', 50, 'casa', 'luz')], tipos, meses)
  const casa = s.find((t) => t.tipoId === 'casa')!
  expect(casa.totalCentavos).toBe(150)
  expect(casa.categorias.map((c) => c.nome)).toEqual(['Luz', 'Móveis'])
  expect(casa.categorias[0].pontos.map((x) => x.totalCentavos)).toEqual([100, 0, 50])
  expect(casa.categorias[1].totalCentavos).toBe(0)
})

test('gasto sem categoria num tipo com categorias vira "Sem categoria"', () => {
  const s = seriesPorTipo([p('2026-11', 70, 'casa'), p('2026-11', 30, 'casa', 'moveis')], tipos, meses)
  const casa = s.find((t) => t.tipoId === 'casa')!
  expect(casa.categorias.map((c) => [c.nome, c.totalCentavos])).toEqual([['Sem categoria', 70], ['Móveis', 30], ['Luz', 0]])
})

test('ignora meses fora do período', () => {
  const s = seriesPorTipo([p('2026-09', 999, 'pet', 'racao'), p('2027-01', 999, 'pet')], tipos, meses)
  const pet = s.find((t) => t.tipoId === 'pet')!
  expect(pet.totalCentavos).toBe(0)
  expect(pet.categorias).toHaveLength(1)
})

test('tipo que não está na lista ainda aparece, com o nome da parcela', () => {
  const s = seriesPorTipo([p('2026-12', 40, 'novo')], tipos, meses)
  expect(s[0]).toMatchObject({ tipoId: 'novo', nome: 'NOVO', totalCentavos: 40 })
})
