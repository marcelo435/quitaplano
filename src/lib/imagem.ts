import type { SupabaseClient } from '@supabase/supabase-js'

export const LADO_MAXIMO = 1280
export const BUCKET_FOTOS = 'fotos'
export type PastaFoto = 'gastos' | 'tipos' | 'cartoes' | 'desejos'

export function dimensoesReduzidas(largura: number, altura: number, max = LADO_MAXIMO) {
  const maior = Math.max(largura, altura)
  if (maior <= max) return { largura, altura }
  const escala = max / maior
  return { largura: Math.max(1, Math.round(largura * escala)), altura: Math.max(1, Math.round(altura * escala)) }
}

function ehHeic(arquivo: File): boolean {
  return /hei[cf]/i.test(arquivo.type) || /\.hei[cf]$/i.test(arquivo.name)
}

/** Reduz a foto no navegador (maior lado ≤ 1280 px) e converte para JPEG. */
export async function comprimirImagem(arquivo: File): Promise<Blob> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(arquivo, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(
      ehHeic(arquivo)
        ? 'Fotos HEIC (do iPhone) não podem ser abertas neste navegador. Escolha uma foto JPG ou PNG.'
        : 'Não foi possível abrir esta foto. Escolha uma foto JPG ou PNG.',
    )
  }
  const { largura, altura } = dimensoesReduzidas(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Não foi possível processar a foto.')
  ctx.drawImage(bitmap, 0, 0, largura, altura)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Não foi possível processar a foto.'))), 'image/jpeg', 0.8),
  )
}

/** Comprime e envia a foto para {userId}/{pasta}/{uuid}.jpg. Retorna o caminho. */
export async function enviarFoto(supabase: SupabaseClient, arquivo: File, pasta: PastaFoto): Promise<string> {
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new Error('Sessão expirada. Entre novamente.')
  const blob = await comprimirImagem(arquivo)
  const path = `${data.user.id}/${pasta}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage.from(BUCKET_FOTOS).upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw new Error('Não foi possível enviar a foto.')
  return path
}

export async function removerFoto(supabase: SupabaseClient, path: string | null | undefined): Promise<void> {
  if (path) await supabase.storage.from(BUCKET_FOTOS).remove([path])
}

/**
 * Foto que pode ser apagada do Storage quando o campo troca ou remove `atual` antes de salvar:
 * só uma enviada nesta edição. A foto já gravada no registro (`inicial`) é apagada pelo servidor ao salvar.
 */
export function fotoParaDescartar(atual: string | null, inicial: string | null): string | null {
  return atual && atual !== inicial ? atual : null
}
