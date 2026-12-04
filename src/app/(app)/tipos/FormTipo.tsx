'use client'

import { useActionState } from 'react'
import CampoFoto from '@/components/CampoFoto'
import { estadoInicial } from '@/lib/form'
import { salvarTipo } from './actions'

type Props = { tipo?: { id: string; nome: string; foto_path: string | null }; fotoUrl?: string | null }

export default function FormTipo({ tipo, fotoUrl }: Props) {
  const [estado, acao, enviando] = useActionState(salvarTipo, estadoInicial)
  return (
    <form action={acao} className="cartao space-y-4">
      {tipo && <input type="hidden" name="id" value={tipo.id} />}
      <div>
        <label htmlFor="nome" className="rotulo">Nome</label>
        <input id="nome" name="nome" defaultValue={tipo?.nome} placeholder="Ex.: Mercado" className="campo" maxLength={60} />
      </div>
      <CampoFoto name="foto_path" pasta="tipos" pathInicial={tipo?.foto_path} urlInicial={fotoUrl} />
      {estado.erro && <p className="erro">{estado.erro}</p>}
      <button className="botao w-full" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar'}</button>
    </form>
  )
}
