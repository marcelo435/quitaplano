import { formatBRL } from '@/lib/dinheiro'
import { nomeMes, type Mes } from '@/lib/mes'
import NumeroAnimado from './NumeroAnimado'
import { COR_CRITICO, COR_TRILHA } from './graficos/cores'

type Props = {
  mes: Mes
  rendaCentavos: number
  gastoCentavos: number
  sobraCentavos: number
  /** Só no mês atual: dia de hoje e total de dias, para marcar na barra onde o mês está. */
  hoje?: { dia: number; diasNoMes: number } | null
}

/** Destaque da tela inicial: quanto sobra (ou faltou) no mês e quanto da renda já foi gasto. */
export default function MedidorOrcamento({ mes, rendaCentavos, gastoCentavos, sobraCentavos, hoje }: Props) {
  const estourou = sobraCentavos < 0
  const pct = rendaCentavos > 0 ? Math.min(100, (gastoCentavos / rendaCentavos) * 100) : gastoCentavos > 0 ? 100 : 0
  const pctHoje = hoje ? (hoje.dia / hoje.diasNoMes) * 100 : null
  const mesCurto = nomeMes(mes).replace(/ de \d{4}$/, '')

  return (
    <section aria-label="Resumo do mês" className="pt-1">
      <p className="text-sm font-medium text-suave">{estourou ? `Faltou em ${mesCurto}` : `Sobra em ${mesCurto}`}</p>
      <NumeroAnimado
        centavos={Math.abs(sobraCentavos)}
        className={`font-display mt-1 block text-[clamp(2.5rem,12vw,3.6rem)] font-extrabold leading-none ${estourou ? 'text-alerta' : 'text-marca'}`}
      />

      <div className="relative mt-7">
        <div
          className="h-3 w-full overflow-hidden rounded-full"
          style={{ background: COR_TRILHA }}
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
          aria-label="Quanto da renda já foi gasto"
        >
          <div className={`anima-barra h-full rounded-full ${estourou ? '' : 'bg-marca'}`} style={{ width: `${pct}%`, ...(estourou ? { background: COR_CRITICO } : {}) }} />
        </div>
        {pctHoje !== null && (
          <div aria-hidden className="absolute -bottom-1 -top-1 w-0.5 rounded-full bg-texto" style={{ left: `${pctHoje}%` }}>
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[11px] font-bold text-texto">hoje</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3 text-sm">
        <span><span className="text-suave">Gasto </span><strong>{formatBRL(gastoCentavos)}</strong></span>
        <span><span className="text-suave">Renda </span><strong>{formatBRL(rendaCentavos)}</strong></span>
      </div>
      <p className="mt-1 text-xs text-suave">
        {rendaCentavos > 0
          ? estourou
            ? 'Os gastos passaram da renda neste mês.'
            : `${Math.round(pct)}% da renda já foi gasto${hoje ? `. Hoje é dia ${hoje.dia} de ${hoje.diasNoMes}.` : '.'}`
          : 'Sem renda informada para este mês.'}
      </p>
    </section>
  )
}
