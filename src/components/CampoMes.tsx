'use client'

import { useState } from 'react'
import { mesAtual, NOMES_MESES, opcoesAno, type Mes } from '@/lib/mes'

/** Seletor de mês com listas de mês e ano (o type="month" vira texto no Firefox). Envia `name` como 'AAAA-MM'. */
export default function CampoMes({ name, rotulo, valorInicial }: { name: string; rotulo: string; valorInicial: Mes }) {
  const [ano, setAno] = useState(valorInicial.slice(0, 4))
  const [mes, setMes] = useState(valorInicial.slice(5, 7))
  const anos = opcoesAno(valorInicial, mesAtual())

  return (
    <fieldset>
      <legend className="rotulo">{rotulo}</legend>
      <input type="hidden" name={name} value={`${ano}-${mes}`} />
      <div className="flex gap-2">
        <select aria-label="Mês" value={mes} onChange={(e) => setMes(e.target.value)} className="campo flex-1">
          {NOMES_MESES.map((nome, i) => {
            const mm = String(i + 1).padStart(2, '0')
            return <option key={mm} value={mm}>{nome[0].toUpperCase() + nome.slice(1)}</option>
          })}
        </select>
        <select aria-label="Ano" value={ano} onChange={(e) => setAno(e.target.value)} className="campo w-28">
          {anos.map((a) => <option key={a} value={String(a)}>{a}</option>)}
        </select>
      </div>
    </fieldset>
  )
}
