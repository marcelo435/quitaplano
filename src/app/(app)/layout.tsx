import NavApp from '@/components/NavApp'
import { exigirUsuario } from '@/lib/supabase/server'

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  await exigirUsuario()
  return (
    <div className="min-h-dvh md:pl-56">
      <NavApp />
      <main className="mx-auto w-full max-w-3xl px-4 pb-44 pt-6 md:pb-24">{children}</main>
    </div>
  )
}
