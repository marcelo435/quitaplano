'use client'

import { useState } from 'react'
import { parseValorBRL, parseValorOuZeroBRL } from '@/lib/dinheiro'

function centavosParaTexto(c: number) {
  return (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

type Props = { name: string; id?: string; rotulo?: string; valorInicialCentavos?: number | null; obrigatorio?: boolean; autoFocus?: boolean; aceitaZero?: boolean }

export default function CampoValor({ name, id = name, rotulo = 'Valor', valorInicialCentavos, obrigatorio = true, autoFocus, aceitaZero = false }: Props) {
  const [texto, setTexto] = useState(valorInicialCentavos ? centavosParaTexto(valorInicialCentavos) : '')
  const invalido = texto.trim() !== '' && (aceitaZero ? parseValorOuZeroBRL(texto) : parseValorBRL(texto)) === null
  return (
    <div>
      <label htmlFor={id} className="rotulo">{rotulo}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-500">R$</span>
        <input
          id={id}
          name={name}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          required={obrigatorio}
          autoFocus={autoFocus}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className={`campo pl-10 text-lg ${invalido ? 'border-red-400' : ''}`}
          aria-invalid={invalido}
        />
      </div>
      {invalido && <p className="mt-1 text-sm text-red-600">Valor inválido. Ex.: 1.234,56</p>}
    </div>
  )
}
