'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { exigirUsuario } from '@/lib/supabase/server'
import { removerFoto } from '@/lib/imagem'
import { enviandoFoto, MSG_AGUARDE_FOTO, texto, type EstadoForm } from '@/lib/form'

export async function salvarTipo(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  if (enviandoFoto(fd)) return { erro: MSG_AGUARDE_FOTO }
  const id = texto(fd, 'id') || null
  const nome = texto(fd, 'nome')
  const foto_path = texto(fd, 'foto_path') || null
  if (!nome) return { erro: 'Informe um nome.' }

  const { supabase } = await exigirUsuario()
  if (id) {
    const { data: antigo } = await supabase.from('tipos').select('foto_path').eq('id', id).single()
    const { error } = await supabase.from('tipos').update({ nome, foto_path }).eq('id', id)
    if (error) return { erro: 'Não foi possível salvar o tipo.' }
    if (antigo?.foto_path && antigo.foto_path !== foto_path) await removerFoto(supabase, antigo.foto_path)
  } else {
    const { error } = await supabase.from('tipos').insert({ nome, foto_path })
    if (error) return { erro: 'Não foi possível salvar o tipo.' }
  }
  revalidatePath('/', 'layout')
  redirect('/tipos')
}

export async function excluirTipo(id: string): Promise<EstadoForm> {
  const { supabase } = await exigirUsuario()
  const { data: antigo } = await supabase.from('tipos').select('foto_path').eq('id', id).single()
  const { error } = await supabase.from('tipos').delete().eq('id', id)
  if (error?.code === '23503') return { erro: 'Este tipo tem gastos lançados. Edite em vez de excluir.' }
  if (error) return { erro: 'Não foi possível excluir o tipo.' }
  await removerFoto(supabase, antigo?.foto_path)
  revalidatePath('/', 'layout')
  redirect('/tipos')
}
