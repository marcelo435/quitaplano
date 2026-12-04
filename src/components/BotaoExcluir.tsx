'use client'

import { useState, useTransition } from 'react'
import type { EstadoForm } from '@/lib/form'

type Props = { acao: () => Promise<EstadoForm | void>; confirmacao: string; rotulo?: string }

export default function BotaoExcluir({ acao, confirmacao, rotulo = 'Excluir' }: Props) {
  const [erro, setErro] = useState<string | null>(null)
  const [pendente, iniciar] = useTransition()
  return (
    <div className="space-y-2">
      <button
        type="button"
        className="botao-perigo w-full"
        disabled={pendente}
        onClick={() => {
          if (!confirm(confirmacao)) return
          setErro(null)
          iniciar(async () => {
            const r = await acao()
            if (r?.erro) setErro(r.erro)
          })
        }}
      >
        {pendente ? 'Excluindo…' : rotulo}
      </button>
      {erro && <p className="erro">{erro}</p>}
    </div>
  )
}
