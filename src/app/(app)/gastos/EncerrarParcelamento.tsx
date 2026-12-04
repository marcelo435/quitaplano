'use client'

import { useState, useTransition } from 'react'
import CampoValor from '@/components/CampoValor'
import { encerrarParcelamento } from './actions'

type Props = { gastoId: string; numParcelas: number; /** Parcela sugerida para começar o encerramento. */ inicial?: number; rotulo?: string }

/** Encerra um parcelamento numa parcela escolhida, com ou sem valor de quitação. */
export default function EncerrarParcelamento({ gastoId, numParcelas, inicial = 2, rotulo = 'Encerrar parcelamento (devolução ou quitação)' }: Props) {
  const [aberto, setAberto] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [pendente, iniciar] = useTransition()

  if (!aberto) {
    return (
      <button type="button" className="botao-sec w-full" onClick={() => setAberto(true)}>
        {rotulo}
      </button>
    )
  }

  return (
    <form
      className="cartao space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        const aPartir = Number(fd.get('a_partir'))
        const valor = String(fd.get('valor_quitacao') ?? '')
        if (!confirm(`Encerrar a partir da parcela ${aPartir}? As parcelas seguintes serão removidas.`)) return
        setErro(null)
        iniciar(async () => {
          const r = await encerrarParcelamento(gastoId, aPartir, valor)
          if (r?.erro) setErro(r.erro)
        })
      }}
    >
      <h2 className="font-semibold">Encerrar parcelamento</h2>
      <p className="text-sm text-suave">
        As parcelas anteriores continuam nos meses delas. Se você quitou o restante, informe quanto pagou: esse valor entra no mês da parcela escolhida. Em caso de devolução, deixe 0.
      </p>
      <div>
        <label htmlFor="a_partir" className="rotulo">A partir da parcela</label>
        <select id="a_partir" name="a_partir" className="campo" defaultValue={Math.min(Math.max(2, inicial), numParcelas)}>
          {Array.from({ length: numParcelas - 1 }, (_, i) => i + 2).map((n) => (
            <option key={n} value={n}>{n}ª parcela</option>
          ))}
        </select>
      </div>
      <CampoValor name="valor_quitacao" rotulo="Valor pago para quitar" obrigatorio={false} aceitaZero />
      {erro && <p className="erro">{erro}</p>}
      <div className="flex gap-2">
        <button type="button" className="botao-sec flex-1" onClick={() => setAberto(false)}>Cancelar</button>
        <button className="botao flex-1" disabled={pendente}>{pendente ? 'Encerrando…' : 'Encerrar'}</button>
      </div>
    </form>
  )
}
