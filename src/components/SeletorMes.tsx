import Link from 'next/link'
import { addMeses, nomeMes, type Mes } from '@/lib/mes'

export default function SeletorMes({ mes, base = '/', extra = '' }: { mes: Mes; base?: string; extra?: string }) {
  const link = (m: Mes) => `${base}?mes=${m}${extra}`
  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl bg-white p-1 ring-1 ring-stone-200">
      <Link href={link(addMeses(mes, -1))} className="rounded-xl px-4 py-2 text-lg text-stone-600 hover:bg-stone-100" aria-label="Mês anterior">‹</Link>
      <span className="font-semibold first-letter:uppercase">{nomeMes(mes)}</span>
      <Link href={link(addMeses(mes, 1))} className="rounded-xl px-4 py-2 text-lg text-stone-600 hover:bg-stone-100" aria-label="Próximo mês">›</Link>
    </div>
  )
}
