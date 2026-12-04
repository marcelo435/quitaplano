'use client'

import { useFormAcao } from '@/lib/useFormAcao'
import CampoValor from '@/components/CampoValor'
import { salvarRenda, type EstadoRenda } from './actions'

const inicial: EstadoRenda = { erro: null }

export default function FormRenda({ mesPadrao, valorAtual }: { mesPadrao: string; valorAtual: number }) {
  const [estado, acao, enviando] = useFormAcao(salvarRenda, inicial)
  return (
    <form onSubmit={acao} className="cartao space-y-4">
      <div>
        <label htmlFor="mes" className="rotulo">A partir de</label>
        <input id="mes" name="mes" type="month" required defaultValue={mesPadrao} className="campo" />
      </div>
      <CampoValor name="valor" rotulo="Renda mensal" valorInicialCentavos={valorAtual || null} aceitaZero />
      <p className="text-sm text-stone-500">A renda vale para os meses seguintes até você mudar.</p>
      {estado.erro && <p className="erro">{estado.erro}</p>}
      {estado.ok && <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm text-marca">Renda salva.</p>}
      <button className="botao w-full" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar renda'}</button>
    </form>
  )
}
