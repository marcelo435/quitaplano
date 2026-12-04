import { formatBRL } from '@/lib/dinheiro'
import { mesCurto, nomeMes, type Mes } from '@/lib/mes'
import type { PontoSerie } from '@/lib/resumo'

type Props = {
  pontos: PontoSerie[]
  /** Mês em destaque: coluna na cor cheia; as outras ficam mais apagadas. */
  destaque?: Mes
  /** Nome do gráfico para leitores de tela. */
  rotulo: string
  /** Versão pequena, para as categorias: sem rótulos nem dica ao passar o dedo. */
  mini?: boolean
}

/** Colunas mês a mês de uma série só, na cor escolhida pela pessoa. */
export default function ColunasMensais({ pontos, destaque, rotulo, mini }: Props) {
  const max = Math.max(0, ...pontos.map((p) => p.totalCentavos))
  const ultimo = pontos.length - 1

  return (
    <div className={mini ? '' : 'pt-9'}>
      <ol aria-label={rotulo} className={`flex items-end ${mini ? 'h-8 gap-0.5' : 'h-32 gap-1.5'}`}>
        {pontos.map((p, i) => {
          const ativo = p.mes === destaque
          const altura = p.totalCentavos ? `max(${(p.totalCentavos / max) * 100}%, 3px)` : '2px'
          const dica = `${mesCurto(p.mes)}: ${formatBRL(p.totalCentavos)}`
          return (
            <li
              key={p.mes}
              tabIndex={mini ? undefined : 0}
              title={mini ? dica : undefined}
              className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end rounded-t-[4px] outline-none"
            >
              <span className="sr-only">{nomeMes(p.mes)}: {formatBRL(p.totalCentavos)}</span>
              <span
                aria-hidden
                className={`anima-faixa block w-full rounded-t-[4px] transition-opacity ${mini ? '' : 'max-w-8'} ${
                  !p.totalCentavos ? 'bg-linha' : ativo ? 'bg-sec' : 'bg-sec/45 group-hover:bg-sec/70 group-focus-visible:bg-sec/70'
                }`}
                style={{ height: altura, '--i': i } as React.CSSProperties}
              />
              {!mini && (
                <span
                  aria-hidden
                  className={`pointer-events-none absolute -top-9 z-10 hidden whitespace-nowrap rounded-lg bg-painel-alto px-2 py-1 text-xs font-semibold text-texto shadow-lg ring-1 ring-linha group-hover:block group-focus-visible:block ${
                    i === 0 ? 'left-0' : i === ultimo ? 'right-0' : 'left-1/2 -translate-x-1/2'
                  }`}
                >
                  {dica}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {!mini && (
        <div aria-hidden className="mt-1.5 flex gap-1.5 border-t border-linha pt-1.5">
          {pontos.map((p) => (
            <span key={p.mes} className={`min-w-0 flex-1 truncate text-center text-[10px] ${p.mes === destaque ? 'font-bold text-texto' : 'text-suave'}`}>
              {mesCurto(p.mes).slice(0, 3)}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
