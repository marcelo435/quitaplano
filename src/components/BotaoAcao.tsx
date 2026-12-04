'use client'

import { useState, useTransition } from 'react'
import type { EstadoForm } from '@/lib/form'

type Props = { acao: () => Promise<EstadoForm | void>; rotulo: string; pendente: string; classe?: string; confirmacao?: string }

/** Botão que chama uma ação do servidor fora de um formulário e mostra o erro, se houver. */
export default function BotaoAcao({ acao, rotulo, pendente: rotuloPendente, classe = 'botao w-full', confirmacao }: Props) {
  const [erro, setErro] = useState<string | null>(null)
  const [pendente, iniciar] = useTransition()
  return (
    <div className="space-y-2">
      <button
        type="button"
        className={classe}
        disabled={pendente}
        onClick={() => {
          if (confirmacao && !confirm(confirmacao)) return
          setErro(null)
          iniciar(async () => {
            const r = await acao()
            if (r?.erro) setErro(r.erro)
          })
        }}
      >
        {pendente ? rotuloPendente : rotulo}
      </button>
      {erro && <p className="erro">{erro}</p>}
    </div>
  )
}
