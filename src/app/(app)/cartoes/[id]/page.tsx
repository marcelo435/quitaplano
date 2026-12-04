import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cabecalho from '@/components/Cabecalho'
import CartaoVisual from '@/components/CartaoVisual'
import Icone from '@/components/Icone'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarFaturasCartao, urlsAssinadas } from '@/lib/dados'
import { formatBRL } from '@/lib/dinheiro'
import { addMeses, mesAtual, nomeMes } from '@/lib/mes'
import { rotuloParcela } from '@/lib/fatura'
import { linkGasto } from '@/lib/navegacao'

export default async function AbaCartao({ params }: PageProps<'/cartoes/[id]'>) {
  const { id } = await params
  const { supabase } = await exigirUsuario()
  const { data: cartao } = await supabase.from('cartoes').select('*').eq('id', id).maybeSingle()
  if (!cartao) notFound()
  const urls = await urlsAssinadas(supabase, [cartao.foto_path])
  const atual = mesAtual()
  const faturas = await carregarFaturasCartao(supabase, id, atual, addMeses(atual, 5))

  return (
    <>
      <Cabecalho titulo={cartao.nome} voltar="/cartoes" acao={<Link href={`/cartoes/${id}/editar`} className="botao-sec">Editar</Link>} />
      <div className="mb-7 max-w-sm">
        <CartaoVisual
          nome={cartao.nome}
          descricao={cartao.descricao}
          fotoUrl={cartao.foto_path ? urls.get(cartao.foto_path) : null}
          diaFechamento={cartao.dia_fechamento}
          diaVencimento={cartao.dia_vencimento}
          grande
        />
      </div>

      <h2 className="titulo-secao">Faturas</h2>
      <div className="space-y-3">
        {faturas.map((f, i) => (
          <section key={f.mes} className={`cartao ${i === 0 ? 'ring-1 ring-sec/50' : ''}`}>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-bold first-letter:uppercase">
                {nomeMes(f.mes)} {i === 0 && <span className="ml-1 rounded-full bg-sec px-2 py-0.5 text-xs font-bold normal-case text-sobre-sec">atual</span>}
              </h3>
              <span className="font-display text-lg font-bold">{formatBRL(f.totalCentavos)}</span>
            </div>
            <p className="text-xs text-suave">Vence dia {cartao.dia_vencimento}</p>
            {f.parcelas.length > 0 ? (
              <ul className="mt-3 divide-y divide-linha">
                {f.parcelas.map((p) => (
                  <li key={`${p.gastoId}-${p.numero}`}>
                    <Link href={linkGasto(p.gastoId, `/cartoes/${id}`)} className="linha-toque flex items-center justify-between gap-3 py-2 text-sm">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate">{p.descricao || p.tipoNome}</span>
                        {rotuloParcela(p) && (
                          <span className="shrink-0 rounded-md bg-painel-alto px-1.5 py-0.5 text-xs font-semibold text-suave">{rotuloParcela(p)}</span>
                        )}
                      </span>
                      <span className="flex shrink-0 items-center gap-1 tabular-nums">
                        {formatBRL(p.valorCentavos)}
                        <Icone nome="avancar" className="h-4 w-4 text-apagado" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-suave">Sem gastos nesta fatura.</p>
            )}
          </section>
        ))}
      </div>
    </>
  )
}
