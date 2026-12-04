import { afterAll, beforeAll, expect, test } from 'vitest'
import { criarUsuario, removerUsuario, type Usuario } from './helpers'

let A: Usuario
let tipo: string

beforeAll(async () => {
  A = await criarUsuario('teste-parcela-ini')
  const { data, error } = await A.client.from('tipos').insert({ nome: 'Loja' }).select('id').single()
  if (error) throw error
  tipo = data.id
}, 30000)

afterAll(async () => { await removerUsuario(A) }, 30000)

const tres = [
  { numero: 1, valor_centavos: 1000, mes_referencia: '2026-10-01' },
  { numero: 2, valor_centavos: 1000, mes_referencia: '2026-11-01' },
  { numero: 3, valor_centavos: 1000, mes_referencia: '2026-12-01' },
]

function salvar(campos: { id?: string; parcelaInicial?: number; parcelas?: typeof tres | null }) {
  return A.client.rpc('salvar_gasto', {
    p_id: campos.id ?? (null as unknown as string), p_descricao: 'TV', p_valor_centavos: 3000, p_data_compra: '2026-12-04',
    p_foto_path: null as unknown as string, p_tipo_id: tipo, p_cartao_id: null as unknown as string, p_num_parcelas: 3,
    p_parcelas: (campos.parcelas === undefined ? tres : campos.parcelas) as unknown as string,
    ...(campos.parcelaInicial === undefined ? {} : { p_parcela_inicial: campos.parcelaInicial }),
  })
}

test('grava a parcela atual informada', async () => {
  const { data: id, error } = await salvar({ parcelaInicial: 3 })
  expect(error).toBeNull()
  const { data } = await A.client.from('gastos').select('parcela_inicial').eq('id', id as string).single()
  expect(data?.parcela_inicial).toBe(3)
})

test('sem informar, a parcela atual é 1', async () => {
  const { data: id } = await salvar({})
  const { data } = await A.client.from('gastos').select('parcela_inicial').eq('id', id as string).single()
  expect(data?.parcela_inicial).toBe(1)
})

test('recusa parcela atual maior que o total de parcelas', async () => {
  expect((await salvar({ parcelaInicial: 4 })).error).not.toBeNull()
  expect((await salvar({ parcelaInicial: 0 })).error).not.toBeNull()
})

test('mudar a parcela atual exige refazer as parcelas', async () => {
  const { data: id } = await salvar({ parcelaInicial: 1 })
  const { error } = await salvar({ id: id as string, parcelaInicial: 2, parcelas: null })
  expect(error?.message).toContain('parcelas obrigatórias')
})

test('parcelamento encerrado não muda a parcela atual', async () => {
  const { data: id } = await salvar({ parcelaInicial: 1 })
  expect((await A.client.rpc('encerrar_parcelamento', { p_gasto_id: id as string, p_a_partir: 3, p_valor_quitacao_centavos: 0 })).error).toBeNull()
  const { error } = await salvar({ id: id as string, parcelaInicial: 2, parcelas: null })
  expect(error?.message).toContain('gasto encerrado')
})
