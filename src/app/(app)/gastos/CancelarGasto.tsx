'use client'

import { useState, useTransition } from 'react'
import BotaoExcluir from '@/components/BotaoExcluir'
import { encerrarParcelamento, excluirGasto } from './actions'
import EncerrarParcelamento from './EncerrarParcelamento'

type Props = {
  gastoId: string
  numParcelas: number
  /** Primeira parcela de um mês que ainda não chegou (só para parcelamento em andamento). */
  proxima: { numero: number; mes: string } | null
}

/** Formas de desfazer um gasto: tirar só as parcelas que faltam, quitar antes ou apagar tudo. */
export default function CancelarGasto({ gastoId, numParcelas, proxima }: Props) {
  const [erro, setErro] = useState<string | null>(null)
  const [pendente, iniciar] = useTransition()
  // A 1ª parcela ainda não chegou: cancelar daqui pra frente é o mesmo que apagar.
  const podeCortar = proxima !== null && proxima.numero >= 2

  return (
    <section className="cartao space-y-4" aria-labelledby="titulo-cancelar">
      <h2 id="titulo-cancelar" className="titulo-secao mb-0">Cancelar</h2>

      {podeCortar && (
        <div className="space-y-2">
          <p className="text-sm text-suave">
            Devolveu a compra ou parou de pagar? As parcelas a partir da {proxima.numero}ª ({proxima.mes}) saem. As anteriores continuam nos meses delas.
          </p>
          <button
            type="button"
            className="botao-sec w-full"
            disabled={pendente}
            onClick={() => {
              if (!confirm(`Cancelar as parcelas a partir da ${proxima.numero}ª?`)) return
              setErro(null)
              iniciar(async () => {
                const r = await encerrarParcelamento(gastoId, proxima.numero, '0')
                if (r?.erro) setErro(r.erro)
              })
            }}
          >
            {pendente ? 'Cancelando…' : 'Cancelar as próximas parcelas'}
          </button>
          {erro && <p className="erro">{erro}</p>}
          <EncerrarParcelamento gastoId={gastoId} numParcelas={numParcelas} inicial={proxima.numero} rotulo="Quitar antes ou escolher outra parcela" />
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm text-suave">Apagar tira o gasto de todos os meses, como se nunca tivesse existido.</p>
        <BotaoExcluir acao={excluirGasto.bind(null, gastoId)} confirmacao="Apagar este gasto e todas as parcelas?" rotulo="Apagar gasto" />
      </div>
    </section>
  )
}
