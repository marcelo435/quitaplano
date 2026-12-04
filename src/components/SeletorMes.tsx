import Link from 'next/link'
import { addMeses, nomeMes, type Mes } from '@/lib/mes'
import Icone from './Icone'

const seta = 'flex h-10 w-10 items-center justify-center rounded-full bg-painel text-suave transition hover:bg-painel-alto hover:text-texto active:scale-90'

export default function SeletorMes({ mes, base = '/', extra = '' }: { mes: Mes; base?: string; extra?: string }) {
  const link = (m: Mes) => `${base}?mes=${m}${extra}`
  const [nome, ano] = nomeMes(mes).split(' de ')
  return (
    <div className="flex items-center justify-between gap-2">
      <Link href={link(addMeses(mes, -1))} className={seta} aria-label="Mês anterior"><Icone nome="voltar" /></Link>
      {/* key faz o nome entrar animado a cada troca de mês */}
      <p key={mes} className="anima-pulo text-center leading-tight">
        <span className="font-display block text-lg font-bold first-letter:uppercase">{nome}</span>
        <span className="text-xs text-suave">{ano}</span>
      </p>
      <Link href={link(addMeses(mes, 1))} className={seta} aria-label="Próximo mês"><Icone nome="avancar" /></Link>
    </div>
  )
}
