import { formatBRL } from '@/lib/dinheiro'
import { COR_CRITICO, COR_SERIE_1, COR_TRILHA } from './graficos/cores'

export default function MedidorOrcamento({ rendaCentavos, gastoCentavos, sobraCentavos }: { rendaCentavos: number; gastoCentavos: number; sobraCentavos: number }) {
  const estourou = sobraCentavos < 0
  const pct = rendaCentavos > 0 ? Math.min(100, (gastoCentavos / rendaCentavos) * 100) : gastoCentavos > 0 ? 100 : 0
  return (
    <div className="cartao space-y-3">
      <dl className="grid grid-cols-3 gap-2 text-center">
        <div>
          <dt className="text-xs text-stone-500">Renda</dt>
          <dd className="font-semibold tabular-nums">{formatBRL(rendaCentavos)}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Gasto</dt>
          <dd className="font-semibold tabular-nums">{formatBRL(gastoCentavos)}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">{estourou ? 'Faltou' : 'Sobra'}</dt>
          <dd className={`font-semibold tabular-nums ${estourou ? 'text-red-700' : 'text-marca'}`}>{formatBRL(Math.abs(sobraCentavos))}</dd>
        </div>
      </dl>
      <div
        className="h-3 w-full overflow-hidden rounded-full"
        style={{ background: COR_TRILHA }}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-label="Quanto da renda já foi gasto"
      >
        <div className="h-3 rounded-full" style={{ width: `${pct}%`, background: estourou ? COR_CRITICO : COR_SERIE_1 }} />
      </div>
      <p className="text-center text-xs text-stone-600">
        {rendaCentavos > 0
          ? estourou
            ? '⚠ Gastos acima da renda neste mês'
            : `${Math.round(pct)}% da renda gasto`
          : 'Sem renda informada'}
      </p>
    </div>
  )
}
