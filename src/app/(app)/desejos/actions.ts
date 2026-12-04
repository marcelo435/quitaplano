'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { exigirUsuario } from '@/lib/supabase/server'
import { removerFoto } from '@/lib/imagem'
import { parseValorBRL, parseValorOuZeroBRL } from '@/lib/dinheiro'
import { enviandoFoto, MSG_AGUARDE_FOTO, texto, type EstadoForm } from '@/lib/form'
import { hojeISO } from '@/lib/mes'

export async function salvarDesejo(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  if (enviandoFoto(fd)) return { erro: MSG_AGUARDE_FOTO }
  const id = texto(fd, 'id') || null
  const nome = texto(fd, 'nome')
  const preco = parseValorBRL(texto(fd, 'preco'))
  const guardado = parseValorOuZeroBRL(texto(fd, 'guardado'))
  const tipo_id = texto(fd, 'tipo_id') || null
  const categoria_id = tipo_id ? texto(fd, 'categoria_id') || null : null
  const foto_path = texto(fd, 'foto_path') || null
  if (!nome) return { erro: 'Informe o que você quer.' }
  if (preco === null) return { erro: 'Preço inválido.' }
  if (guardado === null) return { erro: 'Valor guardado inválido.' }

  const { supabase } = await exigirUsuario()
  const valores = { nome, preco_centavos: preco, guardado_centavos: guardado, tipo_id, categoria_id, foto_path }
  if (id) {
    const { data: antigo } = await supabase.from('desejos').select('foto_path').eq('id', id).single()
    const { error } = await supabase.from('desejos').update(valores).eq('id', id)
    if (error) return { erro: erroDesejo(error.code) }
    if (antigo?.foto_path && antigo.foto_path !== foto_path) await removerFoto(supabase, antigo.foto_path)
  } else {
    const { error } = await supabase.from('desejos').insert(valores)
    if (error) return { erro: erroDesejo(error.code) }
  }
  revalidatePath('/desejos')
  redirect('/desejos')
}

function erroDesejo(codigo: string | undefined) {
  return codigo === '23503' ? 'Essa categoria não é do tipo escolhido.' : 'Não foi possível salvar.'
}

export async function excluirDesejo(id: string): Promise<EstadoForm> {
  const { supabase } = await exigirUsuario()
  const { data: antigo } = await supabase.from('desejos').select('foto_path').eq('id', id).single()
  const { error } = await supabase.from('desejos').delete().eq('id', id)
  if (error) return { erro: 'Não foi possível excluir.' }
  await removerFoto(supabase, antigo?.foto_path)
  revalidatePath('/desejos')
  redirect('/desejos')
}

/** Marca como comprado e abre o lançamento do gasto já preenchido com o item. */
export async function marcarComprado(id: string): Promise<EstadoForm> {
  const { supabase } = await exigirUsuario()
  const { error } = await supabase.from('desejos').update({ comprado_em: hojeISO() }).eq('id', id)
  if (error) return { erro: 'Não foi possível marcar como comprado.' }
  revalidatePath('/desejos')
  redirect(`/gastos/novo?desejo=${id}`)
}

export async function voltarParaLista(id: string): Promise<EstadoForm> {
  const { supabase } = await exigirUsuario()
  const { error } = await supabase.from('desejos').update({ comprado_em: null }).eq('id', id)
  if (error) return { erro: 'Não foi possível desfazer.' }
  revalidatePath('/desejos')
  redirect('/desejos')
}
