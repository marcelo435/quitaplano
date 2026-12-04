import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { criarUsuario, removerUsuario, type Usuario } from './helpers'

let A: Usuario
let B: Usuario

beforeAll(async () => {
  A = await criarUsuario('teste-cat-a')
  B = await criarUsuario('teste-cat-b')
}, 30000)

afterAll(async () => {
  await removerUsuario(A)
  await removerUsuario(B)
}, 30000)

async function novoTipo(u: Usuario, nome = 'Casa') {
  const { data, error } = await u.client.from('tipos').insert({ nome }).select('id').single()
  if (error) throw error
  return data.id as string
}

async function novaCategoria(u: Usuario, tipoId: string, nome = 'Móveis') {
  const { data, error } = await u.client.from('categorias').insert({ tipo_id: tipoId, nome }).select('id').single()
  if (error) throw error
  return data.id as string
}

function salvar(u: Usuario, campos: { id?: string | null; tipoId: string; categoriaId: string | null; comParcelas?: boolean }) {
  return u.client.rpc('salvar_gasto', {
    p_id: campos.id ?? null, p_descricao: 'teste', p_valor_centavos: 1000, p_data_compra: '2026-12-01',
    p_foto_path: null, p_tipo_id: campos.tipoId, p_cartao_id: null, p_num_parcelas: 1,
    p_parcelas: campos.comParcelas === false ? null : [{ numero: 1, valor_centavos: 1000, mes_referencia: '2026-12-01' }],
    p_categoria_id: campos.categoriaId,
  })
}

describe('categorias', () => {
  test('B não vê nem altera categorias de A', async () => {
    const cat = await novaCategoria(A, await novoTipo(A))
    expect((await B.client.from('categorias').select('id').eq('id', cat)).data).toEqual([])
    expect((await B.client.from('categorias').update({ nome: 'hack' }).eq('id', cat).select('id')).data).toEqual([])
    expect((await B.client.from('categorias').delete().eq('id', cat).select('id')).data).toEqual([])
  })

  test('B não cria categoria em tipo de A', async () => {
    const { error } = await B.client.from('categorias').insert({ tipo_id: await novoTipo(A), nome: 'x' })
    expect(error).not.toBeNull()
  })

  test('gasto grava a categoria do próprio tipo', async () => {
    const tipo = await novoTipo(A)
    const cat = await novaCategoria(A, tipo)
    const { data: id, error } = await salvar(A, { tipoId: tipo, categoriaId: cat })
    expect(error).toBeNull()
    const { data } = await A.client.from('gastos').select('categoria_id').eq('id', id as string).single()
    expect(data?.categoria_id).toBe(cat)
  })

  test('gasto recusa categoria de outro tipo', async () => {
    const tipo1 = await novoTipo(A, 'Casa')
    const tipo2 = await novoTipo(A, 'Lazer')
    const catDoTipo2 = await novaCategoria(A, tipo2, 'Cinema')
    const { error } = await salvar(A, { tipoId: tipo1, categoriaId: catDoTipo2 })
    expect(error).not.toBeNull()
  })

  test('B não usa categoria de A em gasto', async () => {
    const tipoA = await novoTipo(A)
    const catA = await novaCategoria(A, tipoA)
    const { error } = await salvar(B, { tipoId: await novoTipo(B), categoriaId: catA })
    expect(error).not.toBeNull()
  })

  test('editar gasto troca a categoria sem refazer parcelas', async () => {
    const tipo = await novoTipo(A)
    const cat1 = await novaCategoria(A, tipo, 'Móveis')
    const cat2 = await novaCategoria(A, tipo, 'Limpeza')
    const { data: id } = await salvar(A, { tipoId: tipo, categoriaId: cat1 })
    const { error } = await salvar(A, { id: id as string, tipoId: tipo, categoriaId: cat2, comParcelas: false })
    expect(error).toBeNull()
    const { data } = await A.client.from('gastos').select('categoria_id').eq('id', id as string).single()
    expect(data?.categoria_id).toBe(cat2)
  })

  test('excluir categoria deixa o gasto sem categoria', async () => {
    const tipo = await novoTipo(A)
    const cat = await novaCategoria(A, tipo)
    const { data: id } = await salvar(A, { tipoId: tipo, categoriaId: cat })
    const del = await A.client.from('categorias').delete().eq('id', cat)
    expect(del.error).toBeNull()
    const { data } = await A.client.from('gastos').select('categoria_id, tipo_id').eq('id', id as string).single()
    expect(data).toEqual({ categoria_id: null, tipo_id: tipo })
  })
})

describe('desejos', () => {
  test('cria desejo com tipo, categoria, preço e valor guardado', async () => {
    const tipo = await novoTipo(A)
    const cat = await novaCategoria(A, tipo)
    const { data, error } = await A.client.from('desejos')
      .insert({ nome: 'Sofá', preco_centavos: 250000, guardado_centavos: 50000, tipo_id: tipo, categoria_id: cat })
      .select('nome, preco_centavos, guardado_centavos, comprado_em').single()
    expect(error).toBeNull()
    expect(data).toEqual({ nome: 'Sofá', preco_centavos: 250000, guardado_centavos: 50000, comprado_em: null })
  })

  test('B não vê nem altera desejos de A', async () => {
    const { data: d } = await A.client.from('desejos').insert({ nome: 'Bike', preco_centavos: 100000 }).select('id').single()
    expect((await B.client.from('desejos').select('id').eq('id', d!.id)).data).toEqual([])
    expect((await B.client.from('desejos').update({ nome: 'hack' }).eq('id', d!.id).select('id')).data).toEqual([])
  })

  test('B não usa tipo de A em desejo', async () => {
    const { error } = await B.client.from('desejos').insert({ nome: 'x', preco_centavos: 100, tipo_id: await novoTipo(A) })
    expect(error).not.toBeNull()
  })

  test('preço deve ser positivo e valor guardado não negativo', async () => {
    expect((await A.client.from('desejos').insert({ nome: 'x', preco_centavos: 0 })).error).not.toBeNull()
    expect((await A.client.from('desejos').insert({ nome: 'x', preco_centavos: 100, guardado_centavos: -1 })).error).not.toBeNull()
  })

  test('excluir tipo sem gastos deixa o desejo sem tipo', async () => {
    const tipo = await novoTipo(A)
    const cat = await novaCategoria(A, tipo)
    const { data: d } = await A.client.from('desejos')
      .insert({ nome: 'TV', preco_centavos: 300000, tipo_id: tipo, categoria_id: cat }).select('id').single()
    const del = await A.client.from('tipos').delete().eq('id', tipo)
    expect(del.error).toBeNull()
    const { data } = await A.client.from('desejos').select('tipo_id, categoria_id').eq('id', d!.id).single()
    expect(data).toEqual({ tipo_id: null, categoria_id: null })
  })
})
