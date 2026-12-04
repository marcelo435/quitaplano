import Link from 'next/link'
import Foto from '@/components/Foto'
import { formatBRL } from '@/lib/dinheiro'
import { NOMES_MESES, type Mes } from '@/lib/mes'
import type { SerieTipo } from '@/lib/resumo'
import ColunasMensais from './ColunasMensais'

type Props = {
  serie: SerieTipo
  fotoUrl?: string | null
  /** Último mês do período, em destaque nas colunas e nos valores. */
  mes: Mes
  /** Link para editar o tipo (na página de gráficos). */
  href?: string
}

const valorNoMes = (pontos: SerieTipo['pontos'], mes: Mes) => pontos.find((p) => p.mes === mes)?.totalCentavos ?? 0

/** Um tipo de gasto: colunas mês a mês do tipo e uma linha com minigráfico para cada categoria dele. */
export default function GraficoDoTipo({ serie, fotoUrl, mes, href }: Props) {
  const n = serie.pontos.length
  const media = Math.round(serie.totalCentavos / Math.max(1, n))
  const nomeDoMes = NOMES_MESES[Number(mes.slice(5, 7)) - 1]
  const titulo = <h3 className="truncate font-bold text-texto">{serie.nome}</h3>

  return (
    <section id={`tipo-${serie.tipoId}`} aria-label={`Gráfico de ${serie.nome}`} className="cartao scroll-mt-6">
      <div className="flex items-center gap-3">
        <Foto url={fotoUrl ?? null} nome={serie.nome} tamanho={40} />
        <div className="min-w-0 flex-1">
          {href ? <Link href={href} className="block hover:underline">{titulo}</Link> : titulo}
          <p className="text-xs text-suave">
            {serie.totalCentavos ? `Média de ${formatBRL(media)} por mês` : `Nenhum gasto nos últimos ${n} meses`}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-lg font-extrabold leading-tight text-texto">{formatBRL(valorNoMes(serie.pontos, mes))}</p>
          <p className="text-xs text-suave">em {nomeDoMes}</p>
        </div>
      </div>

      <div className="mt-2">
        <ColunasMensais pontos={serie.pontos} destaque={mes} rotulo={`Gasto com ${serie.nome} por mês`} />
      </div>

      {serie.categorias.length > 0 && (
        <ul className="mt-4 divide-y divide-linha/60 border-t border-linha/60" aria-label={`Categorias de ${serie.nome}`}>
          {serie.categorias.map((c) => (
            <li key={c.chave} className="flex items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1 truncate text-sm">{c.nome}</span>
              <div className="w-24 shrink-0 sm:w-36">
                <ColunasMensais mini pontos={c.pontos} destaque={mes} rotulo={`Gasto com ${c.nome} por mês`} />
              </div>
              <span className="w-24 shrink-0 text-right text-sm font-semibold tabular-nums">{formatBRL(valorNoMes(c.pontos, mes))}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
