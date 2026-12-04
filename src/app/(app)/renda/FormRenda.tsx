'use client'

import { useFormAcao } from '@/lib/useFormAcao'
import CampoMes from '@/components/CampoMes'
import CampoValor from '@/components/CampoValor'
import { salvarRenda, type EstadoRenda } from './actions'

const inicial: EstadoRenda = { erro: null }

export default function FormRenda({ mesPadrao, valorAtual }: { mesPadrao: string; valorAtual: number }) {
  const [estado, acao, enviando] = useFormAcao(salvarRenda, inicial)
  return (
    <form onSubmit={acao} className="cartao space-y-4">
      <CampoMes name="mes" rotulo="A partir de" valorInicial={mesPadrao} />
      <CampoValor name="valor" rotulo="Renda mensal" valorInicialCentavos={valorAtual || null} aceitaZero />
      <p className="text-sm text-suave">A renda vale para os meses seguintes até você mudar.</p>
      {estado.erro && <p className="erro">{estado.erro}</p>}
      {estado.ok && <p className="anima-pulo rounded-xl bg-folga/10 px-3 py-2 text-sm text-folga">Renda salva.</p>}
      <button className="botao w-full" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar renda'}</button>
    </form>
  )
}
