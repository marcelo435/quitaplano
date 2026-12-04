'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { exigirUsuario } from '@/lib/supabase/server'
import { removerFoto } from '@/lib/imagem'
import { enviandoFoto, MSG_AGUARDE_FOTO, texto, type EstadoForm } from '@/lib/form'

function dia(fd: FormData, chave: string): number | null {
  const n = Number(texto(fd, chave))
  return Number.isInteger(n) && n >= 1 && n <= 31 ? n : null
}

export async function salvarCartao(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  if (enviandoFoto(fd)) return { erro: MSG_AGUARDE_FOTO }
  const id = texto(fd, 'id') || null
  const nome = texto(fd, 'nome')
  const descricao = texto(fd, 'descricao') || null
  const foto_path = texto(fd, 'foto_path') || null
  const dia_fechamento = dia(fd, 'dia_fechamento')
  const dia_vencimento = dia(fd, 'dia_vencimento')
  if (!nome) return { erro: 'Informe um nome.' }
  if (dia_fechamento === null || dia_vencimento === null) return { erro: 'Dia deve ser entre 1 e 31.' }

  const { supabase } = await exigirUsuario()
  const valores = { nome, descricao, foto_path, dia_fechamento, dia_vencimento }
  let destino: string
  if (id) {
    const { data: antigo } = await supabase.from('cartoes').select('foto_path').eq('id', id).single()
    const { error } = await supabase.from('cartoes').update(valores).eq('id', id)
    if (error) return { erro: 'Não foi possível salvar o cartão.' }
    if (antigo?.foto_path && antigo.foto_path !== foto_path) await removerFoto(supabase, antigo.foto_path)
    destino = `/cartoes/${id}`
  } else {
    const { data, error } = await supabase.from('cartoes').insert(valores).select('id').single()
    if (error) return { erro: 'Não foi possível salvar o cartão.' }
    destino = `/cartoes/${data.id}`
  }
  revalidatePath('/', 'layout')
  redirect(destino)
}

export async function excluirCartao(id: string): Promise<EstadoForm> {
  const { supabase } = await exigirUsuario()
  const { data: antigo } = await supabase.from('cartoes').select('foto_path').eq('id', id).single()
  const { error } = await supabase.from('cartoes').delete().eq('id', id)
  if (error?.code === '23503') return { erro: 'Este cartão tem gastos lançados. Edite em vez de excluir.' }
  if (error) return { erro: 'Não foi possível excluir o cartão.' }
  await removerFoto(supabase, antigo?.foto_path)
  revalidatePath('/', 'layout')
  redirect('/cartoes')
}
