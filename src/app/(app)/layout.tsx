import NavApp from '@/components/NavApp'
import { corLegivel } from '@/lib/cor'
import { exigirUsuario } from '@/lib/supabase/server'

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const { user } = await exigirUsuario()
  // A cor secundária fica no perfil de cada pessoa; corLegivel garante um valor válido e legível.
  const sec = corLegivel(user.user_metadata?.cor_secundaria)
  return (
    <div id="app" className="min-h-dvh md:pl-56" style={{ '--sec': sec } as React.CSSProperties}>
      <NavApp />
      <main className="mx-auto w-full max-w-3xl px-4 pb-32 pt-6 md:pb-24 md:pt-10">{children}</main>
    </div>
  )
}
