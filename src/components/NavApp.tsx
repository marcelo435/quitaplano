'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { sair } from '@/app/login/actions'

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const ICONES: Record<string, React.ReactNode> = {
  inicio: <path {...P} d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z" />,
  cartoes: (
    <g {...P}>
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M3 10.5h18M7 15h4" />
    </g>
  ),
  graficos: <path {...P} d="M5 20V11M12 20V5M19 20v-6" />,
  tipos: (
    <g {...P}>
      <path d="M3.5 12.5V5a1.5 1.5 0 0 1 1.5-1.5h7.5l8 8-9 9z" />
      <circle cx="8.5" cy="8.5" r="1.5" />
    </g>
  ),
  quero: (
    <g {...P}>
      <rect x="3.5" y="9" width="17" height="11" rx="1.5" />
      <path d="M2.5 9h19v-.5a1.5 1.5 0 0 0-1.5-1.5H4a1.5 1.5 0 0 0-1.5 1.5zM12 7v13M12 7c-1.5-3.5-5.5-3.5-5.5-1S10 7 12 7zM12 7c1.5-3.5 5.5-3.5 5.5-1S14 7 12 7z" />
    </g>
  ),
  renda: (
    <g {...P}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.9 2.5 2.1-1.1 1.9-2.5 1.9c-1.2 0-2.1-.5-2.6-1.3M12 6.5V8M12 16v1.5" />
    </g>
  ),
}

const ITENS = [
  { href: '/', rotulo: 'Início', icone: 'inicio' },
  { href: '/cartoes', rotulo: 'Cartões', icone: 'cartoes' },
  { href: '/desejos', rotulo: 'Quero', icone: 'quero' },
  { href: '/graficos', rotulo: 'Gráficos', icone: 'graficos' },
  { href: '/tipos', rotulo: 'Tipos', icone: 'tipos' },
  { href: '/renda', rotulo: 'Renda', icone: 'renda' },
]

function ativo(caminho: string, href: string) {
  return href === '/' ? caminho === '/' : caminho === href || caminho.startsWith(`${href}/`)
}

export default function NavApp() {
  const caminho = usePathname()
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-linha bg-painel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur
                 md:inset-y-0 md:left-0 md:right-auto md:w-56 md:border-r md:border-t-0 md:bg-painel md:pb-0"
    >
      <div className="hidden px-5 pb-8 pt-7 md:block">
        <span className="font-display text-lg font-bold text-marca">QuitaPlano</span>
      </div>
      <ul className="flex md:flex-col md:gap-1 md:px-3">
        {ITENS.map((i) => {
          const atual = ativo(caminho, i.href)
          return (
            <li key={i.href} className="flex-1 md:flex-none">
              <Link
                href={i.href}
                aria-current={atual ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[10.5px] font-semibold md:flex-row md:gap-3 md:rounded-xl md:px-3 md:py-2.5 md:text-sm ${
                  atual ? 'text-marca md:bg-marca/10' : 'text-suave hover:text-texto md:hover:bg-painel-alto'
                }`}
              >
                {atual && <span aria-hidden className="absolute top-0 h-0.5 w-8 rounded-full bg-marca md:hidden" />}
                <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6 md:h-5 md:w-5">{ICONES[i.icone]}</svg>
                {i.rotulo}
              </Link>
            </li>
          )
        })}
        <li className="hidden md:mt-6 md:block">
          <form action={sair}>
            <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-suave hover:bg-painel-alto hover:text-texto">
              Sair
            </button>
          </form>
        </li>
      </ul>
    </nav>
  )
}
