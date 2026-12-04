import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { existsSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

if (existsSync('.env.local')) process.loadEnvFile('.env.local')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
const secret = process.env.SUPABASE_SECRET_KEY!

if (!url || !publishable || !secret) {
  throw new Error('Defina NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY e SUPABASE_SECRET_KEY em .env.local')
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } }
export const admin = createClient(url, secret, opts)

export type Usuario = { id: string; client: SupabaseClient }

export async function criarUsuario(prefixo: string): Promise<Usuario> {
  const email = `${prefixo}-${randomUUID().slice(0, 8)}@quitaplano.test`
  const password = `Senha-${randomUUID()}`
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true })
  if (error) throw error
  const client = createClient(url, publishable, opts)
  const { error: e2 } = await client.auth.signInWithPassword({ email, password })
  if (e2) throw e2
  return { id: data.user!.id, client }
}

export async function removerUsuario(u: Usuario | undefined) {
  if (!u) return
  const { data } = await admin.storage.from('fotos').list(u.id, { limit: 100 })
  if (data?.length) await admin.storage.from('fotos').remove(data.map(f => `${u.id}/${f.name}`))
  await admin.auth.admin.deleteUser(u.id)
}

/** Imagem JPEG mínima (1x1) para testes de upload. */
export const jpeg1x1 = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
)
