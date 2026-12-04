import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cabecalho from '@/components/Cabecalho'
import Foto from '@/components/Foto'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarFaturasCartao, urlsAssinadas } from '@/lib/dados'
import { formatBRL } from '@/lib/dinheiro'
import { addMeses, mesAtual, nomeMes } from '@/lib/mes'
import { rotuloParcela } from '@/lib/fatura'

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
      <div className="cartao mb-5 flex items-center gap-3">
        <Foto url={cartao.foto_path ? urls.get(cartao.foto_path) : null} tamanho={56} vazio="💳" />
        <div>
          {cartao.descricao && <p className="text-stone-700">{cartao.descricao}</p>}
          <p className="text-sm text-stone-500">Fecha dia {cartao.dia_fechamento} · vence dia {cartao.dia_vencimento}</p>
        </div>
      </div>

      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">Faturas</h2>
      <div className="space-y-3">
        {faturas.map((f, i) => (
          <section key={f.mes} className="cartao">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-semibold first-letter:uppercase">
                {nomeMes(f.mes)} {i === 0 && <span className="ml-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium normal-case text-marca">atual</span>}
              </h3>
              <span className="font-semibold tabular-nums">{formatBRL(f.totalCentavos)}</span>
            </div>
            <p className="text-xs text-stone-500">Vence dia {cartao.dia_vencimento}</p>
            {f.parcelas.length > 0 ? (
              <ul className="mt-3 divide-y divide-stone-100">
                {f.parcelas.map((p) => (
                  <li key={`${p.gastoId}-${p.numero}`}>
                    <Link href={`/gastos/${p.gastoId}`} className="flex items-center justify-between gap-3 py-2 text-sm hover:text-marca">
                      <span className="min-w-0 truncate">
                        {p.descricao || p.tipoNome}
                        {rotuloParcela(p) && <span className="text-stone-500"> — {rotuloParcela(p)}</span>}
                      </span>
                      <span className="tabular-nums">{formatBRL(p.valorCentavos)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-stone-500">Sem gastos nesta fatura.</p>
            )}
          </section>
        ))}
      </div>
    </>
  )
}
