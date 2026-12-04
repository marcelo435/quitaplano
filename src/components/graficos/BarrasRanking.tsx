import Link from 'next/link'
import Foto from '@/components/Foto'
import type { NomeIcone } from '@/components/Icone'
import { formatBRL } from '@/lib/dinheiro'
import { COR_SEC } from './cores'

export type ItemRanking = { chave: string; nome: string; totalCentavos: number; fotoUrl?: string | null; href?: string; icone?: NomeIcone }

/** Barras horizontais ordenadas (maior primeiro), uma cor, valor sempre visível. */
export default function BarrasRanking({ itens, rotulo }: { itens: ItemRanking[]; rotulo: string }) {
  if (!itens.length) return <p className="text-sm text-suave">Sem gastos neste mês.</p>
  const max = Math.max(...itens.map((i) => i.totalCentavos))
  const total = itens.reduce((s, i) => s + i.totalCentavos, 0)
  return (
    <ul className="space-y-3" aria-label={rotulo}>
      {itens.map((i, n) => {
        const pct = total ? Math.round((i.totalCentavos / total) * 100) : 0
        const conteudo = (
          <div className="flex items-center gap-3" title={`${i.nome}: ${formatBRL(i.totalCentavos)} (${pct}% do mês)`}>
            {i.fotoUrl !== undefined && <Foto url={i.fotoUrl} tamanho={36} nome={i.icone ? undefined : i.nome} icone={i.icone} />}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate font-medium">{i.nome}</span>
                <span className="shrink-0 tabular-nums">
                  {formatBRL(i.totalCentavos)} <span className="text-xs text-suave">{pct}%</span>
                </span>
              </div>
              <div className="mt-1 h-2 w-full">
                <div
                  className="anima-barra h-2 rounded-r-[4px]"
                  style={{ width: `${Math.max(2, (i.totalCentavos / max) * 100)}%`, background: COR_SEC, '--i': n } as React.CSSProperties}
                />
              </div>
            </div>
          </div>
        )
        return (
          <li key={i.chave}>
            {i.href ? <Link href={i.href} className="linha-toque block py-1">{conteudo}</Link> : conteudo}
          </li>
        )
      })}
    </ul>
  )
}
