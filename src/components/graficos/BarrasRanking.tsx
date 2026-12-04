import Link from 'next/link'
import Foto from '@/components/Foto'
import { formatBRL } from '@/lib/dinheiro'
import { COR_SERIE_1 } from './cores'

export type ItemRanking = { chave: string; nome: string; totalCentavos: number; fotoUrl?: string | null; href?: string; vazio?: string }

/** Barras horizontais ordenadas (maior primeiro), uma cor, valor sempre visível. */
export default function BarrasRanking({ itens, rotulo }: { itens: ItemRanking[]; rotulo: string }) {
  if (!itens.length) return <p className="text-sm text-stone-500">Sem gastos neste mês.</p>
  const max = Math.max(...itens.map((i) => i.totalCentavos))
  const total = itens.reduce((s, i) => s + i.totalCentavos, 0)
  return (
    <ul className="space-y-3" aria-label={rotulo}>
      {itens.map((i) => {
        const pct = total ? Math.round((i.totalCentavos / total) * 100) : 0
        const conteudo = (
          <div className="flex items-center gap-3" title={`${i.nome}: ${formatBRL(i.totalCentavos)} (${pct}% do mês)`}>
            {i.fotoUrl !== undefined && <Foto url={i.fotoUrl} tamanho={36} vazio={i.vazio} />}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate font-medium">{i.nome}</span>
                <span className="shrink-0 tabular-nums">
                  {formatBRL(i.totalCentavos)} <span className="text-xs text-stone-500">{pct}%</span>
                </span>
              </div>
              <div className="mt-1 h-2 w-full">
                <div
                  className="h-2 rounded-r-[4px]"
                  style={{ width: `${Math.max(2, (i.totalCentavos / max) * 100)}%`, background: COR_SERIE_1 }}
                />
              </div>
            </div>
          </div>
        )
        return (
          <li key={i.chave}>
            {i.href ? <Link href={i.href} className="block rounded-xl hover:bg-stone-50">{conteudo}</Link> : conteudo}
          </li>
        )
      })}
    </ul>
  )
}
