'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { sair } from '@/app/login/actions'
import Icone, { type NomeIcone } from './Icone'

type Item = { href: string; rotulo: string; icone: NomeIcone }

const INICIO: Item = { href: '/', rotulo: 'Início', icone: 'inicio' }
const CARTOES: Item = { href: '/cartoes', rotulo: 'Cartões', icone: 'cartao' }
const QUERO: Item = { href: '/desejos', rotulo: 'Quero', icone: 'presente' }
const MAIS: Item = { href: '/mais', rotulo: 'Mais', icone: 'menu' }

/** Celular: 4 abas + o botão de novo gasto no meio (posição 2 de 0 a 4). */
const ABAS = [
  { item: INICIO, posicao: 0 },
  { item: CARTOES, posicao: 1 },
  { item: QUERO, posicao: 3 },
  { item: MAIS, posicao: 4 },
]

/** Computador: tudo à vista na barra lateral. */
const LATERAL: Item[] = [
  INICIO,
  CARTOES,
  QUERO,
  { href: '/graficos', rotulo: 'Gráficos', icone: 'grafico' },
  { href: '/tipos', rotulo: 'Tipos', icone: 'etiqueta' },
  { href: '/renda', rotulo: 'Renda', icone: 'renda' },
  { href: '/mais', rotulo: 'Aparência', icone: 'paleta' },
]

const dentro = (caminho: string, href: string) => caminho === href || caminho.startsWith(`${href}/`)

/** Qual aba do celular fica acesa: o que não tem aba própria (gráficos, tipos, renda) fica em "Mais". */
function abaAtual(caminho: string): Item | null {
  if (caminho === '/gastos/novo') return null // quem fica aceso é o botão +
  if (dentro(caminho, '/cartoes')) return CARTOES
  if (dentro(caminho, '/desejos')) return QUERO
  if (['/mais', '/graficos', '/tipos', '/renda'].some((h) => dentro(caminho, h))) return MAIS
  return INICIO
}

export default function NavApp() {
  const caminho = usePathname()
  const aba = abaAtual(caminho)
  const posicao = ABAS.find((a) => a.item === aba)?.posicao ?? null
  const novoGasto = caminho === '/gastos/novo'

  return (
    <>
      {/* Celular */}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-20 border-t border-linha/70 bg-painel/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <ul className="relative flex">
          <li
            aria-hidden
            className={`pointer-events-none absolute top-1.5 flex h-8 w-1/5 justify-center transition-[left,opacity] duration-300 ease-[cubic-bezier(.3,1.3,.5,1)] ${posicao === null ? 'opacity-0' : ''}`}
            style={{ left: `${(posicao ?? 2) * 20}%` }}
          >
            <span className="h-8 w-14 rounded-full bg-sec/15" />
          </li>
          {ABAS.slice(0, 2).map(({ item }) => <Aba key={item.href} item={item} ativa={item === aba} />)}
          <li className="flex w-1/5 justify-center">
            <Link
              href="/gastos/novo"
              aria-label="Novo gasto"
              aria-current={novoGasto ? 'page' : undefined}
              className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-marca text-sobre-marca ring-4 ring-fundo transition hover:bg-marca-clara active:scale-90"
            >
              <Icone nome="mais" className={`h-7 w-7 transition-transform duration-300 ${novoGasto ? 'rotate-90' : ''}`} />
            </Link>
          </li>
          {ABAS.slice(2).map(({ item }) => <Aba key={item.href} item={item} ativa={item === aba} />)}
        </ul>
      </nav>

      {/* Computador */}
      <nav aria-label="Principal" className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col bg-painel px-3 md:flex">
        <span className="font-display px-3 pb-6 pt-7 text-lg font-extrabold text-marca">QuitaPlano</span>
        <Link href="/gastos/novo" className="botao mb-5">
          <Icone nome="mais" /> Novo gasto
        </Link>
        <ul className="flex flex-col gap-1">
          {LATERAL.map((i) => {
            const ativa = i.href === '/' ? caminho === '/' : dentro(caminho, i.href)
            return (
              <li key={i.href}>
                <Link
                  href={i.href}
                  aria-current={ativa ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                    ativa ? 'bg-sec/15 text-sec' : 'text-suave hover:bg-painel-alto hover:text-texto'
                  }`}
                >
                  <Icone nome={i.icone} />
                  {i.rotulo}
                </Link>
              </li>
            )
          })}
        </ul>
        <form action={sair} className="mt-auto pb-6">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-suave transition-colors hover:bg-painel-alto hover:text-texto">
            <Icone nome="sair" /> Sair
          </button>
        </form>
      </nav>
    </>
  )
}

function Aba({ item, ativa }: { item: Item; ativa: boolean }) {
  return (
    <li className="w-1/5">
      <Link
        href={item.href}
        aria-current={ativa ? 'page' : undefined}
        className={`relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold transition-colors ${ativa ? 'text-sec' : 'text-suave hover:text-texto'}`}
      >
        <Icone nome={item.icone} className={`h-6 w-6 transition-transform duration-300 ${ativa ? '-translate-y-0.5' : ''}`} />
        {item.rotulo}
      </Link>
    </li>
  )
}
