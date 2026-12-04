'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { sair } from '@/app/login/actions'

const ITENS = [
  { href: '/', rotulo: 'Início', icone: '🏠' },
  { href: '/cartoes', rotulo: 'Cartões', icone: '💳' },
  { href: '/graficos', rotulo: 'Gráficos', icone: '📊' },
  { href: '/tipos', rotulo: 'Tipos', icone: '🏷️' },
  { href: '/renda', rotulo: 'Renda', icone: '💰' },
]

function ativo(caminho: string, href: string) {
  return href === '/' ? caminho === '/' : caminho === href || caminho.startsWith(`${href}/`)
}

export default function NavApp() {
  const caminho = usePathname()
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)]
                 md:inset-y-0 md:left-0 md:right-auto md:w-56 md:border-r md:border-t-0 md:pb-0"
    >
      <div className="hidden px-5 py-6 text-xl font-semibold text-marca md:block">QuitaPlano</div>
      <ul className="flex md:flex-col md:gap-1 md:px-3">
        {ITENS.map((i) => (
          <li key={i.href} className="flex-1 md:flex-none">
            <Link
              href={i.href}
              className={`flex flex-col items-center gap-0.5 py-2 text-xs md:flex-row md:gap-3 md:rounded-xl md:px-3 md:py-2.5 md:text-sm ${
                ativo(caminho, i.href) ? 'font-semibold text-marca md:bg-teal-50' : 'text-stone-600 md:hover:bg-stone-100'
              }`}
            >
              <span aria-hidden className="text-lg md:text-base">{i.icone}</span>
              {i.rotulo}
            </Link>
          </li>
        ))}
        <li className="hidden md:mt-4 md:block">
          <form action={sair}>
            <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-stone-600 hover:bg-stone-100">
              ↩ Sair
            </button>
          </form>
        </li>
      </ul>
    </nav>
  )
}
