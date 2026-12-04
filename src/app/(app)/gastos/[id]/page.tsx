import { notFound } from 'next/navigation'
import BotaoExcluir from '@/components/BotaoExcluir'
import Cabecalho from '@/components/Cabecalho'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarOpcoesGasto, urlsAssinadas } from '@/lib/dados'
import { formatBRL } from '@/lib/dinheiro'
import { hojeISO, mesAtual, mesDeData, nomeMes } from '@/lib/mes'
import FormGasto from '../FormGasto'
import EncerrarParcelamento from '../EncerrarParcelamento'
import { excluirGasto } from '../actions'
import { rotuloParcela, situacaoParcelamento } from '@/lib/fatura'
import AndamentoParcelas from '../AndamentoParcelas'

export default async function EditarGasto({ params }: PageProps<'/gastos/[id]'>) {
  const { id } = await params
  const { supabase } = await exigirUsuario()
  const [{ data: gasto }, { data: parcelas }, opcoes] = await Promise.all([
    supabase.from('gastos')
      .select('id, descricao, valor_centavos, data_compra, tipo_id, categoria_id, cartao_id, num_parcelas, parcela_inicial, foto_path, encerrado_na_parcela')
      .eq('id', id).maybeSingle(),
    supabase.from('parcelas').select('numero, valor_centavos, mes_referencia').eq('gasto_id', id).order('numero'),
    carregarOpcoesGasto(supabase),
  ])
  if (!gasto) notFound()
  const urls = await urlsAssinadas(supabase, [gasto.foto_path])
  const mes = mesAtual()
  const lista = (parcelas ?? []).map((p) => ({ numero: p.numero, valorCentavos: p.valor_centavos, mesReferencia: mesDeData(p.mes_referencia) }))
  const situacao = gasto.num_parcelas >= 2 && gasto.encerrado_na_parcela == null && lista.length > 0
    ? situacaoParcelamento(lista, mes)
    : null

  return (
    <>
      <Cabecalho titulo="Editar gasto" voltar={`/?mes=${parcelas?.[0] ? mesDeData(parcelas[0].mes_referencia) : ''}`} />
      <div className="space-y-4">
        {situacao && <AndamentoParcelas situacao={situacao} numParcelas={gasto.num_parcelas} parcelas={lista} mes={mes} />}

        <FormGasto
          tipos={opcoes.tipos}
          cartoes={opcoes.cartoes}
          hoje={hojeISO()}
          gasto={gasto}
          fotoUrl={gasto.foto_path ? urls.get(gasto.foto_path) : null}
        />

        {parcelas && parcelas.length > 0 && (
          <section className="cartao">
            <h2 className="mb-2 font-semibold">Parcelas</h2>
            <ul className="divide-y divide-linha text-sm">
              {parcelas.map((p) => (
                <li key={p.numero} className={`flex justify-between py-2 ${mesDeData(p.mes_referencia) < mes ? 'text-apagado' : ''}`}>
                  <span>
                    {rotuloParcela({ numero: p.numero, numParcelas: gasto.num_parcelas, encerradoNaParcela: gasto.encerrado_na_parcela }) ?? 'À vista'}
                    <span className="ml-2 text-suave">{nomeMes(mesDeData(p.mes_referencia))}</span>
                    {mesDeData(p.mes_referencia) === mes && (
                      <span className="ml-2 rounded-full bg-marca px-2 py-0.5 text-xs font-semibold text-sobre-marca">este mês</span>
                    )}
                  </span>
                  <span className="tabular-nums">{formatBRL(p.valor_centavos)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {gasto.num_parcelas >= 2 && gasto.encerrado_na_parcela == null && (
          <EncerrarParcelamento gastoId={gasto.id} numParcelas={gasto.num_parcelas} />
        )}
        <BotaoExcluir acao={excluirGasto.bind(null, gasto.id)} confirmacao="Excluir este gasto e todas as parcelas?" rotulo="Excluir gasto" />
      </div>
    </>
  )
}
