'use server'

import { revalidatePath } from 'next/cache'
import { normalizarCor } from '@/lib/cor'
import { exigirUsuario } from '@/lib/supabase/server'

/** Guarda a cor secundária no perfil de quem está logado (vale em todos os aparelhos). */
export async function salvarCor(cor: string): Promise<{ erro: string | null }> {
  const valor = normalizarCor(cor)
  if (!valor) return { erro: 'Cor inválida.' }
  const { supabase } = await exigirUsuario()
  const { error } = await supabase.auth.updateUser({ data: { cor_secundaria: valor } })
  if (error) return { erro: 'Não foi possível salvar a cor.' }
  revalidatePath('/', 'layout')
  return { erro: null }
}
