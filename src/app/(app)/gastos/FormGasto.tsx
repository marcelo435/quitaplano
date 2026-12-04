'use client'

import { useState } from 'react'
import { useFormAcao } from '@/lib/useFormAcao'
import CampoFoto from '@/components/CampoFoto'
import CampoValor from '@/components/CampoValor'
import SeletorCategoria from '@/components/SeletorCategoria'
import SeletorTipo, { type OpcaoTipo } from '@/components/SeletorTipo'
import { MAX_PARCELAS } from '@/lib/fatura'
import PreviaParcelas from './PreviaParcelas'
import { estadoInicial } from '@/lib/form'
import { salvarGasto } from './actions'

export type GastoForm = {
  id: string
  descricao: string
  valor_centavos: number
  data_compra: string
  tipo_id: string
  categoria_id: string | null
  cartao_id: string | null
  num_parcelas: number
  parcela_inicial: number
  foto_path: string | null
  encerrado_na_parcela: number | null
}

type Props = {
  tipos: OpcaoTipo[]
  cartoes: { id: string; nome: string; dia_fechamento: number; dia_vencimento: number }[]
  hoje: string
  gasto?: GastoForm
  fotoUrl?: string | null
  cartaoInicial?: string | null
  /** Valores sugeridos para um gasto novo (ex.: item da lista Quero que foi comprado). */
  sugestao?: { descricao: string; valorCentavos: number; tipoId: string | null; categoriaId: string | null }
  /** Edição: tela para onde a ficha do gasto volta depois de salvar. */
  voltarPara?: string
}

export default function FormGasto({ tipos, cartoes, hoje, gasto, fotoUrl, cartaoInicial, sugestao, voltarPara }: Props) {
  const [fotoEnviando, setFotoEnviando] = useState(false)
  const [tipoId, setTipoId] = useState(gasto?.tipo_id ?? sugestao?.tipoId ?? '')
  const [valorCentavos, setValorCentavos] = useState<number | null>(gasto?.valor_centavos ?? sugestao?.valorCentavos ?? null)
  const [cartaoId, setCartaoId] = useState(gasto ? gasto.cartao_id ?? '' : cartaoInicial ?? '')
  const [numParcelas, setNumParcelas] = useState(gasto?.num_parcelas ?? 1)
  const [escolhaParcelaInicial, setParcelaInicial] = useState(gasto?.parcela_inicial ?? 1)
  const [dataCompra, setDataCompra] = useState(gasto?.data_compra ?? hoje)
  const [estado, acao, enviando] = useFormAcao(salvarGasto, estadoInicial)
  const parcelaInicial = Math.min(escolhaParcelaInicial, numParcelas)
  const cartao = cartoes.find((c) => c.id === cartaoId)
  const travado = gasto?.encerrado_na_parcela != null
  return (
    <form onSubmit={acao} className="cartao space-y-5">
      {gasto && <input type="hidden" name="id" value={gasto.id} />}
      {voltarPara && <input type="hidden" name="de" value={voltarPara} />}
      {travado && (
        <p className="aviso">
          Parcelamento encerrado na parcela {gasto!.encerrado_na_parcela}. Valor, data, cartão e parcelas não podem mais ser alterados.
        </p>
      )}
      <fieldset disabled={travado} className="space-y-5 disabled:opacity-60">
        <CampoValor name="valor" valorInicialCentavos={gasto?.valor_centavos ?? sugestao?.valorCentavos} autoFocus={!gasto} onChange={setValorCentavos} />
      </fieldset>

      <SeletorTipo name="tipo_id" tipos={tipos} valorInicial={gasto?.tipo_id ?? sugestao?.tipoId} onChange={setTipoId} />
      <SeletorCategoria name="categoria_id" tipo={tipos.find((t) => t.id === tipoId)} valorInicial={gasto?.categoria_id ?? sugestao?.categoriaId} />

      <fieldset disabled={travado} className="space-y-5 disabled:opacity-60">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="cartao_id" className="rotulo">Cartão</label>
            <select id="cartao_id" name="cartao_id" value={cartaoId} onChange={(e) => setCartaoId(e.target.value)} className="campo">
              <option value="">Fora do cartão</option>
              {cartoes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="num_parcelas" className="rotulo">Parcelas</label>
            <select id="num_parcelas" name="num_parcelas" value={numParcelas} onChange={(e) => setNumParcelas(Number(e.target.value))} className="campo">
              {Array.from({ length: MAX_PARCELAS }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n === 1 ? 'À vista (1x)' : `${n}x`}</option>
              ))}
            </select>
          </div>
        </div>
        <div className={numParcelas > 1 ? 'grid grid-cols-2 gap-3' : ''}>
          {numParcelas > 1 && (
            <div>
              <label htmlFor="parcela_inicial" className="rotulo">Parcela atual</label>
              <select id="parcela_inicial" name="parcela_inicial" value={parcelaInicial} onChange={(e) => setParcelaInicial(Number(e.target.value))} className="campo">
                {Array.from({ length: numParcelas }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n === 1 ? '1ª (compra nova)' : `${n}ª de ${numParcelas}`}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label htmlFor="data_compra" className="rotulo">{parcelaInicial > 1 ? 'Data de referência' : 'Data da compra'}</label>
            <input id="data_compra" name="data_compra" type="date" required value={dataCompra} onChange={(e) => setDataCompra(e.target.value)} className="campo" />
          </div>
        </div>
        {numParcelas > 1 && parcelaInicial > 1 && (
          <p className="-mt-3 text-sm text-suave">
            Já estava pagando? A {parcelaInicial}ª parcela entra no mês desta data e o app avança uma parcela por mês.
          </p>
        )}
        {!travado && <PreviaParcelas
          valorCentavos={valorCentavos}
          numParcelas={numParcelas}
          parcelaInicial={parcelaInicial}
          dataCompra={dataCompra}
          cartao={cartao ? { diaFechamento: cartao.dia_fechamento, diaVencimento: cartao.dia_vencimento } : null}
        />}
      </fieldset>

      <div>
        <label htmlFor="descricao" className="rotulo">Descrição</label>
        <input id="descricao" name="descricao" defaultValue={gasto?.descricao ?? sugestao?.descricao} placeholder="Ex.: compras da semana" className="campo" maxLength={120} />
      </div>
      <CampoFoto name="foto_path" pasta="gastos" onEnviandoChange={setFotoEnviando} pathInicial={gasto?.foto_path} urlInicial={fotoUrl} />
      {estado.erro && <p className="erro">{estado.erro}</p>}
      <button className="botao w-full" disabled={enviando || fotoEnviando}>{fotoEnviando ? 'Aguarde a foto…' : enviando ? 'Salvando…' : 'Salvar gasto'}</button>
    </form>
  )
}
