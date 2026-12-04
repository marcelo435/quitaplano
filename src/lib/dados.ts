import type { SupabaseClient } from '@supabase/supabase-js'
import { BUCKET_FOTOS } from './imagem'

/** Gera URLs assinadas (1 h) para as fotos privadas. Chave = path. */
export async function urlsAssinadas(supabase: SupabaseClient, paths: (string | null | undefined)[]) {
  const unicos = [...new Set(paths.filter((p): p is string => !!p))]
  const mapa = new Map<string, string>()
  if (!unicos.length) return mapa
  const { data } = await supabase.storage.from(BUCKET_FOTOS).createSignedUrls(unicos, 3600)
  data?.forEach((d) => { if (d.path && d.signedUrl) mapa.set(d.path, d.signedUrl) })
  return mapa
}
