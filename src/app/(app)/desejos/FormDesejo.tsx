'use client'

import { useState } from 'react'
import { useFormAcao } from '@/lib/useFormAcao'
import CampoFoto from '@/components/CampoFoto'
import CampoValor from '@/components/CampoValor'
import SeletorCategoria from '@/components/SeletorCategoria'
import SeletorTipo, { type OpcaoTipo } from '@/components/SeletorTipo'
import { estadoInicial } from '@/lib/form'
import { salvarDesejo } from './actions'

export type DesejoForm = {
  id: string
  nome: string
  preco_centavos: number
  guardado_centavos: number
  tipo_id: string | null
  categoria_id: string | null
  foto_path: string | null
}

export default function FormDesejo({ tipos, desejo, fotoUrl }: { tipos: OpcaoTipo[]; desejo?: DesejoForm; fotoUrl?: string | null }) {
  const [fotoEnviando, setFotoEnviando] = useState(false)
  const [tipoId, setTipoId] = useState(desejo?.tipo_id ?? '')
  const [estado, acao, enviando] = useFormAcao(salvarDesejo, estadoInicial)
  return (
    <form onSubmit={acao} className="cartao space-y-5">
      {desejo && <input type="hidden" name="id" value={desejo.id} />}
      <div>
        <label htmlFor="nome" className="rotulo">O que você quer</label>
        <input id="nome" name="nome" defaultValue={desejo?.nome} placeholder="Ex.: Sofá retrátil" className="campo" maxLength={80} autoFocus={!desejo} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <CampoValor name="preco" rotulo="Preço" valorInicialCentavos={desejo?.preco_centavos} />
        <CampoValor name="guardado" rotulo="Já guardei" valorInicialCentavos={desejo?.guardado_centavos} obrigatorio={false} aceitaZero />
      </div>
      <SeletorTipo name="tipo_id" tipos={tipos} valorInicial={desejo?.tipo_id} onChange={setTipoId} opcional />
      <SeletorCategoria name="categoria_id" tipo={tipos.find((t) => t.id === tipoId)} valorInicial={desejo?.categoria_id} />
      <CampoFoto name="foto_path" pasta="desejos" onEnviandoChange={setFotoEnviando} pathInicial={desejo?.foto_path} urlInicial={fotoUrl} />
      {estado.erro && <p className="erro">{estado.erro}</p>}
      <button className="botao w-full" disabled={enviando || fotoEnviando}>{fotoEnviando ? 'Aguarde a foto…' : enviando ? 'Salvando…' : 'Salvar'}</button>
    </form>
  )
}
