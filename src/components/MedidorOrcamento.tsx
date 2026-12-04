import { formatBRL } from '@/lib/dinheiro'
import { nomeMes, type Mes } from '@/lib/mes'
import { COR_CRITICO, COR_TRILHA } from './graficos/cores'

type Props = { mes: Mes; rendaCentavos: number; gastoCentavos: number; sobraCentavos: number }

/** Destaque da tela inicial: quanto sobra (ou faltou) no mês, com a barra de quanto da renda já foi gasto. */
export default function MedidorOrcamento({ mes, rendaCentavos, gastoCentavos, sobraCentavos }: Props) {
  const estourou = sobraCentavos < 0
  const pct = rendaCentavos > 0 ? Math.min(100, (gastoCentavos / rendaCentavos) * 100) : gastoCentavos > 0 ? 100 : 0
  const mesCurto = nomeMes(mes).replace(/ de \d{4}$/, '')
  return (
    <section aria-label="Resumo do mês" className="px-1 pt-2">
      <p className="text-sm font-medium text-suave">{estourou ? `Faltou em ${mesCurto}` : `Sobra em ${mesCurto}`}</p>
      <p className={`font-display mt-1 text-[clamp(2.25rem,11vw,3.25rem)] font-bold leading-none tracking-tight ${estourou ? 'text-alerta' : 'text-marca'}`}>
        {formatBRL(Math.abs(sobraCentavos))}
      </p>

      <div
        className="mt-5 h-2.5 w-full overflow-hidden rounded-full"
        style={{ background: COR_TRILHA }}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-label="Quanto da renda já foi gasto"
      >
        <div className="h-full rounded-full bg-marca" style={{ width: `${pct}%`, ...(estourou ? { background: COR_CRITICO } : {}) }} />
      </div>
      <p className="mt-2 text-xs text-suave">
        {rendaCentavos > 0
          ? estourou
            ? 'Os gastos passaram da renda neste mês.'
            : `${Math.round(pct)}% da renda já foi gasto.`
          : 'Sem renda informada para este mês.'}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-painel px-3 py-2.5 ring-1 ring-linha/60">
          <dt className="text-xs text-suave">Renda</dt>
          <dd className="mt-0.5 font-bold">{formatBRL(rendaCentavos)}</dd>
        </div>
        <div className="rounded-2xl bg-painel px-3 py-2.5 ring-1 ring-linha/60">
          <dt className="text-xs text-suave">Gasto</dt>
          <dd className="mt-0.5 font-bold">{formatBRL(gastoCentavos)}</dd>
        </div>
      </dl>
    </section>
  )
}
