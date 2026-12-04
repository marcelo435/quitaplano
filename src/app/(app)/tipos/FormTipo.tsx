'use client'

import { useState } from 'react'
import { useFormAcao } from '@/lib/useFormAcao'
import CampoFoto from '@/components/CampoFoto'
import { estadoInicial } from '@/lib/form'
import { salvarTipo } from './actions'

type Props = { tipo?: { id: string; nome: string; foto_path: string | null }; fotoUrl?: string | null }

export default function FormTipo({ tipo, fotoUrl }: Props) {
  const [fotoEnviando, setFotoEnviando] = useState(false)
  const [estado, acao, enviando] = useFormAcao(salvarTipo, estadoInicial)
  return (
    <form onSubmit={acao} className="cartao space-y-4">
      {tipo && <input type="hidden" name="id" value={tipo.id} />}
      <div>
        <label htmlFor="nome" className="rotulo">Nome</label>
        <input id="nome" name="nome" defaultValue={tipo?.nome} placeholder="Ex.: Mercado" className="campo" maxLength={60} />
      </div>
      <CampoFoto name="foto_path" pasta="tipos" onEnviandoChange={setFotoEnviando} pathInicial={tipo?.foto_path} urlInicial={fotoUrl} />
      {estado.erro && <p className="erro">{estado.erro}</p>}
      <button className="botao w-full" disabled={enviando || fotoEnviando}>{fotoEnviando ? 'Aguarde a foto…' : enviando ? 'Salvando…' : 'Salvar'}</button>
    </form>
  )
}
