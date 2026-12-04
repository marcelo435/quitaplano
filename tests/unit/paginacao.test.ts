import { expect, test } from 'vitest'
import { buscarTodas } from '@/lib/paginacao'

const linhas = Array.from({ length: 2500 }, (_, i) => ({ i }))
const pagina = async (de: number, ate: number) => ({ data: linhas.slice(de, ate + 1), error: null })

test('buscarTodas junta todas as páginas além do limite de 1000', async () => {
  const todas = await buscarTodas(pagina)
  expect(todas).toHaveLength(2500)
  expect(todas[2499]).toEqual({ i: 2499 })
})

test('buscarTodas com exatamente 1000 linhas', async () => {
  const mil = linhas.slice(0, 1000)
  expect(await buscarTodas(async (de, ate) => ({ data: mil.slice(de, ate + 1), error: null }))).toHaveLength(1000)
})

test('buscarTodas propaga erro', async () => {
  await expect(buscarTodas(async () => ({ data: null, error: new Error('falhou') }))).rejects.toThrow('falhou')
})
