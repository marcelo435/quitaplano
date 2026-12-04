'use client'

import { useState } from 'react'
import { useFormAcao } from '@/lib/useFormAcao'
import CampoFoto from '@/components/CampoFoto'
import { estadoInicial } from '@/lib/form'
import { salvarCartao } from './actions'

type Cartao = { id: string; nome: string; descricao: string | null; foto_path: string | null; dia_fechamento: number; dia_vencimento: number }

export default function FormCartao({ cartao, fotoUrl }: { cartao?: Cartao; fotoUrl?: string | null }) {
  const [fotoEnviando, setFotoEnviando] = useState(false)
  const [estado, acao, enviando] = useFormAcao(salvarCartao, estadoInicial)
  return (
    <form onSubmit={acao} className="cartao space-y-4">
      {cartao && <input type="hidden" name="id" value={cartao.id} />}
      <div>
        <label htmlFor="nome" className="rotulo">Nome</label>
        <input id="nome" name="nome" defaultValue={cartao?.nome} placeholder="Ex.: Nubank" className="campo" maxLength={60} />
      </div>
      <div>
        <label htmlFor="descricao" className="rotulo">Descrição</label>
        <input id="descricao" name="descricao" defaultValue={cartao?.descricao ?? ''} placeholder="Ex.: cartão principal" className="campo" maxLength={120} />
      </div>
      <CampoFoto name="foto_path" pasta="cartoes" onEnviandoChange={setFotoEnviando} pathInicial={cartao?.foto_path} urlInicial={fotoUrl} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="dia_fechamento" className="rotulo">Dia de fechamento</label>
          <input id="dia_fechamento" name="dia_fechamento" type="number" inputMode="numeric" min={1} max={31} required defaultValue={cartao?.dia_fechamento} className="campo" />
        </div>
        <div>
          <label htmlFor="dia_vencimento" className="rotulo">Dia de vencimento</label>
          <input id="dia_vencimento" name="dia_vencimento" type="number" inputMode="numeric" min={1} max={31} required defaultValue={cartao?.dia_vencimento} className="campo" />
        </div>
      </div>
      {cartao && <p className="text-sm text-stone-500">Mudanças nos dias valem só para compras novas.</p>}
      {estado.erro && <p className="erro">{estado.erro}</p>}
      <button className="botao w-full" disabled={enviando || fotoEnviando}>{fotoEnviando ? 'Aguarde a foto…' : enviando ? 'Salvando…' : 'Salvar'}</button>
    </form>
  )
}
