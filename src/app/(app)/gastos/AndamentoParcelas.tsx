import { formatBRL } from '@/lib/dinheiro'
import type { SituacaoParcelamento } from '@/lib/fatura'
import { nomeMes, type Mes } from '@/lib/mes'

type Props = {
  situacao: SituacaoParcelamento
  numParcelas: number
  parcelas: { numero: number; mesReferencia: Mes }[]
  mes: Mes
}

function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`
}

/** Em que parcela o parcelamento está neste mês, com uma barra de uma faixa por parcela. */
export default function AndamentoParcelas({ situacao: s, numParcelas, parcelas, mes }: Props) {
  const titulo = s.atual !== null
    ? `Parcela ${s.atual} de ${numParcelas}`
    : s.restantes === 0 ? 'Parcelamento terminado' : `Começa em ${nomeMes(s.primeiroMes)}`

  return (
    <section className="cartao space-y-3" aria-label="Andamento do parcelamento">
      <div>
        <p className="font-display text-2xl font-bold text-texto">{titulo}</p>
        {s.atual !== null && <p className="text-sm text-suave">em {nomeMes(mes)}</p>}
      </div>

      <div className="flex h-2.5 gap-0.5" aria-hidden>
        {[...parcelas].sort((a, b) => a.numero - b.numero).map((p, i) => (
          <div
            key={p.numero}
            style={{ '--i': i } as React.CSSProperties}
            title={`${p.numero}ª: ${nomeMes(p.mesReferencia)}`}
            className={`anima-faixa flex-1 rounded-sm ${p.mesReferencia < mes ? 'bg-folga' : p.mesReferencia === mes ? 'bg-marca' : 'bg-linha'}`}
          />
        ))}
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-suave">
        <span><span className="mr-1 inline-block size-2 rounded-sm bg-folga" />{plural(s.pagas, 'já passou', 'já passaram')}</span>
        {s.atual !== null && <span><span className="mr-1 inline-block size-2 rounded-sm bg-marca" />este mês</span>}
        <span><span className="mr-1 inline-block size-2 rounded-sm bg-linha" />{plural(s.restantes - (s.atual !== null ? 1 : 0), 'por vir', 'por vir')}</span>
      </p>

      {s.restantes > 0 ? (
        <p className="text-sm text-suave">
          Faltam <strong className="text-texto">{formatBRL(s.faltaCentavos)}</strong> em {plural(s.restantes, 'parcela', 'parcelas')}
          {s.atual !== null ? ', contando a deste mês' : ''}. A última cai em {nomeMes(s.ultimoMes)}.
        </p>
      ) : (
        <p className="text-sm text-suave">A última parcela caiu em {nomeMes(s.ultimoMes)}.</p>
      )}
    </section>
  )
}
