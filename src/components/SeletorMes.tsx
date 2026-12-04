import Link from 'next/link'
import { addMeses, nomeMes, type Mes } from '@/lib/mes'

export default function SeletorMes({ mes, base = '/', extra = '' }: { mes: Mes; base?: string; extra?: string }) {
  const link = (m: Mes) => `${base}?mes=${m}${extra}`
  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl bg-painel p-1 ring-1 ring-linha/60">
      <Link href={link(addMeses(mes, -1))} className="rounded-xl px-4 py-2 text-lg text-suave hover:bg-painel-alto" aria-label="Mês anterior">‹</Link>
      <span className="font-bold first-letter:uppercase">{nomeMes(mes)}</span>
      <Link href={link(addMeses(mes, 1))} className="rounded-xl px-4 py-2 text-lg text-suave hover:bg-painel-alto" aria-label="Próximo mês">›</Link>
    </div>
  )
}
