import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { criarUsuario, jpeg1x1, removerUsuario, type Usuario } from './helpers'

let A: Usuario
let B: Usuario

beforeAll(async () => {
  A = await criarUsuario('teste-a')
  B = await criarUsuario('teste-b')
}, 30000)

afterAll(async () => {
  await removerUsuario(A)
  await removerUsuario(B)
}, 30000)

async function novoTipo(u: Usuario, nome = 'Mercado') {
  const { data, error } = await u.client.from('tipos').insert({ nome }).select('id').single()
  if (error) throw error
  return data.id as string
}

function parcelas(valores: number[], meses: string[]) {
  return valores.map((v, i) => ({ numero: i + 1, valor_centavos: v, mes_referencia: meses[i] }))
}

const meses10 = Array.from({ length: 10 }, (_, i) => {
  const t = 2026 * 12 + 11 + i
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}-01`
})

async function novoGasto(u: Usuario, tipoId: string, valor: number, n: number, meses = meses10) {
  const { data, error } = await u.client.rpc('salvar_gasto', {
    p_id: null, p_descricao: 'teste', p_valor_centavos: valor, p_data_compra: '2026-12-01',
    p_foto_path: null, p_tipo_id: tipoId, p_cartao_id: null, p_num_parcelas: n,
    p_parcelas: parcelas(Array.from({ length: n }, () => valor / n), meses),
  })
  if (error) throw error
  return data as string
}

async function parcelasDe(u: Usuario, gastoId: string) {
  const { data, error } = await u.client.from('parcelas')
    .select('id, numero, valor_centavos, mes_referencia').eq('gasto_id', gastoId).order('numero')
  if (error) throw error
  return data
}

describe('isolamento entre usuários', () => {
  test('B não vê tipos de A', async () => {
    const id = await novoTipo(A)
    const { data } = await B.client.from('tipos').select('id').eq('id', id)
    expect(data).toEqual([])
    const upd = await B.client.from('tipos').update({ nome: 'hack' }).eq('id', id).select('id')
    expect(upd.data).toEqual([])
    const del = await B.client.from('tipos').delete().eq('id', id).select('id')
    expect(del.data).toEqual([])
    const { data: ainda } = await A.client.from('tipos').select('nome').eq('id', id).single()
    expect(ainda?.nome).toBe('Mercado')
  })

  test('B não usa tipo de A em gasto', async () => {
    const id = await novoTipo(A)
    const { error } = await B.client.rpc('salvar_gasto', {
      p_id: null, p_descricao: '', p_valor_centavos: 100, p_data_compra: '2026-12-01',
      p_foto_path: null, p_tipo_id: id, p_cartao_id: null, p_num_parcelas: 1,
      p_parcelas: parcelas([100], ['2026-12-01']),
    })
    expect(error).not.toBeNull()
  })

  test('B não envia foto na pasta de A', async () => {
    const ruim = await B.client.storage.from('fotos').upload(`${A.id}/x.jpg`, jpeg1x1, { contentType: 'image/jpeg' })
    expect(ruim.error).not.toBeNull()
    const bom = await B.client.storage.from('fotos').upload(`${B.id}/x.jpg`, jpeg1x1, { contentType: 'image/jpeg' })
    expect(bom.error).toBeNull()
  })

  test('B não lê foto de A', async () => {
    const up = await A.client.storage.from('fotos').upload(`${A.id}/a.jpg`, jpeg1x1, { contentType: 'image/jpeg' })
    expect(up.error).toBeNull()
    const { data, error } = await B.client.storage.from('fotos').createSignedUrl(`${A.id}/a.jpg`, 60)
    expect(data?.signedUrl ?? null).toBeNull()
    expect(error).not.toBeNull()
  })
})

describe('salvar_gasto', () => {
  test('cria gasto e parcelas atomicamente', async () => {
    const tipo = await novoTipo(A)
    const id = await novoGasto(A, tipo, 3000, 3)
    expect(await parcelasDe(A, id)).toHaveLength(3)

    const { error } = await A.client.rpc('salvar_gasto', {
      p_id: null, p_descricao: 'ruim', p_valor_centavos: 100, p_data_compra: '2026-12-01',
      p_foto_path: null, p_tipo_id: tipo, p_cartao_id: null, p_num_parcelas: 2,
      p_parcelas: parcelas([100, 0], ['2026-12-01', '2027-01-01']),
    })
    expect(error).not.toBeNull()
    const { data } = await A.client.from('gastos').select('id').eq('descricao', 'ruim')
    expect(data).toEqual([])
  })

  test('com p_parcelas null mantém parcelas', async () => {
    const tipo = await novoTipo(A)
    const id = await novoGasto(A, tipo, 2000, 2)
    const antes = await parcelasDe(A, id)
    const { error } = await A.client.rpc('salvar_gasto', {
      p_id: id, p_descricao: 'nova descrição', p_valor_centavos: 2000, p_data_compra: '2026-12-01',
      p_foto_path: null, p_tipo_id: tipo, p_cartao_id: null, p_num_parcelas: 2, p_parcelas: null,
    })
    expect(error).toBeNull()
    expect((await parcelasDe(A, id)).map(p => p.id)).toEqual(antes.map(p => p.id))
  })
})

describe('encerrar_parcelamento', () => {
  test('quitação', async () => {
    const tipo = await novoTipo(A)
    const id = await novoGasto(A, tipo, 10000, 10)
    const mes4 = (await parcelasDe(A, id))[3].mes_referencia
    const { error } = await A.client.rpc('encerrar_parcelamento', { p_gasto_id: id, p_a_partir: 4, p_valor_quitacao_centavos: 5000 })
    expect(error).toBeNull()
    const ps = await parcelasDe(A, id)
    expect(ps.map(p => [p.numero, p.valor_centavos])).toEqual([[1, 1000], [2, 1000], [3, 1000], [4, 5000]])
    expect(ps[3].mes_referencia).toBe(mes4)
    const { data: g } = await A.client.from('gastos').select('encerrado_na_parcela').eq('id', id).single()
    expect(g?.encerrado_na_parcela).toBe(4)
  })

  test('devolução', async () => {
    const tipo = await novoTipo(A)
    const id = await novoGasto(A, tipo, 10000, 10)
    const { error } = await A.client.rpc('encerrar_parcelamento', { p_gasto_id: id, p_a_partir: 4, p_valor_quitacao_centavos: 0 })
    expect(error).toBeNull()
    expect((await parcelasDe(A, id)).map(p => p.numero)).toEqual([1, 2, 3])
  })

  test('valida limites', async () => {
    const tipo = await novoTipo(A)
    const id = await novoGasto(A, tipo, 10000, 10)
    const enc = (a: number, gasto = id) =>
      A.client.rpc('encerrar_parcelamento', { p_gasto_id: gasto, p_a_partir: a, p_valor_quitacao_centavos: 0 })
    expect((await enc(1)).error).not.toBeNull()
    expect((await enc(11)).error).not.toBeNull()
    expect((await enc(5)).error).toBeNull()
    expect((await enc(6)).error).not.toBeNull()
    const avista = await novoGasto(A, tipo, 500, 1)
    expect((await enc(2, avista)).error).not.toBeNull()
  })

  test('gasto encerrado não muda valor', async () => {
    const tipo = await novoTipo(A)
    const id = await novoGasto(A, tipo, 2000, 2)
    await A.client.rpc('encerrar_parcelamento', { p_gasto_id: id, p_a_partir: 2, p_valor_quitacao_centavos: 0 })
    const { error } = await A.client.rpc('salvar_gasto', {
      p_id: id, p_descricao: 'x', p_valor_centavos: 3000, p_data_compra: '2026-12-01',
      p_foto_path: null, p_tipo_id: tipo, p_cartao_id: null, p_num_parcelas: 2, p_parcelas: null,
    })
    expect(error?.message).toContain('gasto encerrado')
  })
})

test('excluir tipo com gastos falha', async () => {
  const tipo = await novoTipo(A)
  await novoGasto(A, tipo, 100, 1)
  const { error } = await A.client.from('tipos').delete().eq('id', tipo)
  expect(error?.code).toBe('23503')
})
