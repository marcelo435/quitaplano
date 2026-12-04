import { formatBRL } from '@/lib/dinheiro'
import { dataValida, nomeMes } from '@/lib/mes'
import { dividirValor, gerarParcelas, type RegraCartao } from '@/lib/fatura'

type Props = {
  valorCentavos: number | null
  numParcelas: number
  parcelaInicial: number
  dataCompra: string
  cartao: RegraCartao | null
}

/** Mostra, enquanto a pessoa preenche, quanto fica cada parcela e em que meses elas caem. */
export default function PreviaParcelas({ valorCentavos, numParcelas, parcelaInicial, dataCompra, cartao }: Props) {
  if (numParcelas < 2 || !dataValida(dataCompra)) return null

  const valido = valorCentavos !== null && valorCentavos >= numParcelas
  const valores = valido ? dividirValor(valorCentavos, numParcelas) : null
  // Os meses não dependem do valor; sem valor válido, usa um qualquer só para calcular as datas.
  const meses = gerarParcelas({ valorCentavos: valido ? valorCentavos : numParcelas, dataCompra, numParcelas, cartao, parcelaInicial })
    .map((p) => nomeMes(p.mesReferencia))
  const ultima = meses[numParcelas - 1]

  return (
    <div role="status" aria-live="polite" className="rounded-xl border-l-4 border-sec bg-painel-alto/60 p-3 text-sm">
      {valores && (
        <p className="font-semibold text-texto">
          {valores[0] === valores[1]
            ? `${numParcelas}x de ${formatBRL(valores[1])}`
            : `${numParcelas}x: 1ª de ${formatBRL(valores[0])} e as outras de ${formatBRL(valores[1])}`}
        </p>
      )}
      {parcelaInicial === 1 ? (
        <p className="text-suave">Da 1ª parcela em {meses[0]} até a última em {ultima}.</p>
      ) : (
        <>
          <p className="text-suave">
            {parcelaInicial === numParcelas
              ? `A ${parcelaInicial}ª parcela, a última, cai em ${ultima}.`
              : `A ${parcelaInicial}ª parcela cai em ${meses[parcelaInicial - 1]} e a última em ${ultima}.`}
          </p>
          <p className="text-suave">
            {parcelaInicial === 2
              ? `A 1ª parcela fica em ${meses[0]}.`
              : `As parcelas 1 a ${parcelaInicial - 1} ficam de ${meses[0]} a ${meses[parcelaInicial - 2]}.`}
          </p>
        </>
      )}
    </div>
  )
}
