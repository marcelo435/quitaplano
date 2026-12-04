/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cabecalho from '@/components/Cabecalho'
import Foto from '@/components/Foto'
import Icone from '@/components/Icone'
import { exigirUsuario } from '@/lib/supabase/server'
import { urlsAssinadas } from '@/lib/dados'
import { formatBRL } from '@/lib/dinheiro'
import { dividirValor, rotuloParcela, situacaoParcelamento } from '@/lib/fatura'
import { dataPorExtenso, mesAtual, mesDeData, nomeMes } from '@/lib/mes'
import { voltarSeguro } from '@/lib/navegacao'
import { FORA_DO_CARTAO } from '@/lib/resumo'
import AndamentoParcelas from '../AndamentoParcelas'
import CancelarGasto from '../CancelarGasto'

/** Ficha do gasto: tudo sobre ele, com os atalhos para editar e cancelar. */
export default async function FichaGasto({ params, searchParams }: PageProps<'/gastos/[id]'>) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const { supabase } = await exigirUsuario()
  const [{ data: gasto }, { data: parcelas }] = await Promise.all([
    supabase.from('gastos')
      .select('id, descricao, valor_centavos, data_compra, num_parcelas, parcela_inicial, foto_path, encerrado_na_parcela, tipos(nome, foto_path), categorias(nome), cartoes(nome)')
      .eq('id', id).maybeSingle(),
    supabase.from('parcelas').select('numero, valor_centavos, mes_referencia').eq('gasto_id', id).order('numero'),
  ])
  if (!gasto) notFound()

  const mes = mesAtual()
  const lista = (parcelas ?? []).map((p) => ({ numero: p.numero, valorCentavos: p.valor_centavos, mesReferencia: mesDeData(p.mes_referencia) }))
  const parcelado = gasto.num_parcelas >= 2
  const encerrado = gasto.encerrado_na_parcela != null
  const situacao = parcelado && !encerrado && lista.length > 0 ? situacaoParcelamento(lista, mes) : null
  const futura = lista.find((p) => p.mesReferencia > mes)
  const proxima = situacao && futura ? { numero: futura.numero, mes: nomeMes(futura.mesReferencia) } : null

  const urls = await urlsAssinadas(supabase, [gasto.foto_path, gasto.tipos?.foto_path])
  const fotoGasto = gasto.foto_path ? urls.get(gasto.foto_path) : null
  const fotoTipo = gasto.tipos?.foto_path ? urls.get(gasto.tipos.foto_path) : null
  const tipoNome = gasto.tipos?.nome ?? ''

  const [primeiraParcela, demais] = parcelado ? dividirValor(gasto.valor_centavos, gasto.num_parcelas) : [gasto.valor_centavos, gasto.valor_centavos]
  const comoPaga = !parcelado
    ? 'À vista'
    : primeiraParcela === demais
      ? `${gasto.num_parcelas}x de ${formatBRL(demais)}`
      : `${gasto.num_parcelas}x (1ª de ${formatBRL(primeiraParcela)}, as outras de ${formatBRL(demais)})`

  const mesDaLista = lista.some((p) => p.mesReferencia === mes) ? mes : lista[0]?.mesReferencia ?? mesDeData(gasto.data_compra)
  const voltar = voltarSeguro(sp.de, `/?mes=${mesDaLista}`)
  const editar = `/gastos/${gasto.id}/editar${sp.de ? `?de=${encodeURIComponent(voltar)}` : ''}`

  const especificacoes: [string, string][] = [
    ['Tipo', tipoNome],
    ['Categoria', gasto.categorias?.nome ?? 'Sem categoria'],
    ['Pagamento', gasto.cartoes?.nome ?? FORA_DO_CARTAO],
    ['Data da compra', dataPorExtenso(gasto.data_compra)],
    ['Parcelas', comoPaga],
  ]
  if (parcelado && gasto.parcela_inicial > 1) especificacoes.push(['Cadastrado a partir da', `${gasto.parcela_inicial}ª parcela`])
  if (lista.length) {
    especificacoes.push([parcelado ? 'Primeira parcela' : 'Entra no mês', nomeMes(lista[0].mesReferencia)])
    if (lista.length > 1) especificacoes.push(['Última parcela', nomeMes(lista[lista.length - 1].mesReferencia)])
  }
  if (encerrado) especificacoes.push(['Encerrado', `na ${gasto.encerrado_na_parcela}ª parcela`])

  return (
    <>
      <Cabecalho
        titulo="Gasto"
        voltar={voltar}
        acao={
          <Link href={editar} className="botao-sec px-3 py-2 text-sm">
            <Icone nome="editar" className="h-4 w-4" /> Editar
          </Link>
        }
      />
      <div className="space-y-4">
        <section className="cartao" aria-label="Resumo do gasto">
          <div className="flex items-center gap-3">
            <Foto url={fotoTipo ?? null} nome={tipoNome} tamanho={48} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold">{gasto.descricao || tipoNome}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-suave">
                {tipoNome}
                {gasto.categorias?.nome && <span className="etiqueta">{gasto.categorias.nome}</span>}
                {encerrado && <span className="rounded-md bg-alerta/15 px-1.5 py-0.5 text-xs font-semibold text-alerta">Encerrado</span>}
              </p>
            </div>
          </div>
          <p className="font-display mt-4 text-[2.5rem] font-extrabold leading-none text-marca">{formatBRL(gasto.valor_centavos)}</p>
          <p className="mt-1.5 text-sm text-suave">{comoPaga}</p>
        </section>

        {situacao && <AndamentoParcelas situacao={situacao} numParcelas={gasto.num_parcelas} parcelas={lista} mes={mes} />}

        <section className="cartao" aria-labelledby="titulo-especificacoes">
          <h2 id="titulo-especificacoes" className="titulo-secao">Especificações</h2>
          <dl className="divide-y divide-linha/70 text-sm">
            {especificacoes.map(([rotulo, valor]) => (
              <div key={rotulo} className="flex justify-between gap-4 py-2.5">
                <dt className="text-suave">{rotulo}</dt>
                <dd className="text-right font-medium">{valor}</dd>
              </div>
            ))}
          </dl>
          {fotoGasto && (
            <a href={fotoGasto} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-xl ring-1 ring-linha">
              <img src={fotoGasto} alt={`Foto do gasto ${gasto.descricao || tipoNome}`} className="max-h-72 w-full object-cover" />
            </a>
          )}
        </section>

        {lista.length > 0 && (
          <section className="cartao" aria-labelledby="titulo-parcelas">
            <h2 id="titulo-parcelas" className="titulo-secao">{parcelado ? 'Parcelas' : 'Mês do gasto'}</h2>
            <ul className="divide-y divide-linha/70 text-sm">
              {lista.map((p) => (
                <li key={p.numero} className={`flex justify-between py-2 ${p.mesReferencia < mes ? 'text-apagado' : ''}`}>
                  <span>
                    {rotuloParcela({ numero: p.numero, numParcelas: gasto.num_parcelas, encerradoNaParcela: gasto.encerrado_na_parcela }) ?? 'À vista'}
                    <span className="ml-2 text-suave">{nomeMes(p.mesReferencia)}</span>
                    {p.mesReferencia === mes && (
                      <span className="ml-2 rounded-full bg-marca px-2 py-0.5 text-xs font-semibold text-sobre-marca">este mês</span>
                    )}
                  </span>
                  <span className="tabular-nums">{formatBRL(p.valorCentavos)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Link href={editar} className="botao w-full">
          <Icone nome="editar" /> Editar gasto
        </Link>

        <CancelarGasto gastoId={gasto.id} numParcelas={gasto.num_parcelas} proxima={proxima} />
      </div>
    </>
  )
}
