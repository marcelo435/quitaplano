'use server'

import { revalidatePath } from 'next/cache'
import { exigirUsuario } from '@/lib/supabase/server'
import { parseValorBRL } from '@/lib/dinheiro'
import { mesParaData } from '@/lib/mes'
import { texto, type EstadoForm } from '@/lib/form'

export type EstadoRenda = EstadoForm & { ok?: boolean }

export async function salvarRenda(_: EstadoRenda, fd: FormData): Promise<EstadoRenda> {
  const mes = texto(fd, 'mes')
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return { erro: 'Mês inválido.' }
  const txt = texto(fd, 'valor')
  const valor = /^0+([,.]0+)?$/.test(txt) ? 0 : parseValorBRL(txt)
  if (valor === null) return { erro: 'Valor inválido.' }
  const { supabase, user } = await exigirUsuario()
  const { error } = await supabase
    .from('rendas')
    .upsert({ user_id: user.id, mes: mesParaData(mes), valor_centavos: valor }, { onConflict: 'user_id,mes' })
  if (error) return { erro: 'Não foi possível salvar a renda.' }
  revalidatePath('/', 'layout')
  return { erro: null, ok: true }
}

export async function excluirRenda(mes: string): Promise<EstadoForm> {
  const { supabase } = await exigirUsuario()
  const { error } = await supabase.from('rendas').delete().eq('mes', mesParaData(mes))
  if (error) return { erro: 'Não foi possível excluir.' }
  revalidatePath('/', 'layout')
  return { erro: null }
}
