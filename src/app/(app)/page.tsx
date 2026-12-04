import Link from 'next/link'
import Foto from '@/components/Foto'
import MedidorOrcamento from '@/components/MedidorOrcamento'
import SeletorMes from '@/components/SeletorMes'
import GraficoPorTipo from '@/components/graficos/GraficoPorTipo'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarParcelas, carregarRendas, urlsAssinadas } from '@/lib/dados'
import { formatBRL } from '@/lib/dinheiro'
import { mesAtual, type Mes } from '@/lib/mes'
import { FORA_DO_CARTAO, resumoDoMes, totaisPorCartao } from '@/lib/resumo'
import { rotuloParcela } from '@/lib/fatura'

function mesValido(v: unknown): v is Mes {
  return typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)
}

export default async function Inicio({ searchParams }: PageProps<'/'>) {
  const { mes: q } = await searchParams
  const mes = mesValido(q) ? q : mesAtual()
  const { supabase } = await exigirUsuario()

  const [parcelas, rendas, { data: tipos }, { data: cartoes }] = await Promise.all([
    carregarParcelas(supabase, mes, mes),
    carregarRendas(supabase),
    supabase.from('tipos').select('id, foto_path'),
    supabase.from('cartoes').select('id, nome, foto_path').order('nome'),
  ])
  const urls = await urlsAssinadas(supabase, [...(tipos ?? []), ...(cartoes ?? [])].map((x) => x.foto_path))
  const fotosTipo = new Map((tipos ?? []).map((t) => [t.id, t.foto_path ? urls.get(t.foto_path) ?? null : null]))

  const resumo = resumoDoMes(parcelas, rendas, mes)
  const porCartao = new Map(totaisPorCartao(parcelas, mes).map((c) => [c.cartaoId, c.totalCentavos]))
  const temRenda = rendas.length > 0

  return (
    <div className="space-y-5">
      <SeletorMes mes={mes} />
      <MedidorOrcamento {...resumo} />
      {!temRenda && (
        <Link href="/renda" className="cartao block text-center text-marca">Informe sua renda →</Link>
      )}

      <section className="cartao">
        <h2 className="mb-3 font-semibold">Gasto por tipo</h2>
        <GraficoPorTipo parcelas={parcelas} mes={mes} fotos={fotosTipo} />
      </section>

      <section className="cartao">
        <h2 className="mb-2 font-semibold">Faturas do mês</h2>
        <ul className="divide-y divide-stone-100">
          {(cartoes ?? []).map((c) => (
            <li key={c.id}>
              <Link href={`/cartoes/${c.id}`} className="flex items-center gap-3 py-2 hover:text-marca">
                <Foto url={c.foto_path ? urls.get(c.foto_path) : null} tamanho={32} vazio="💳" />
                <span className="flex-1">{c.nome}</span>
                <span className="tabular-nums">{formatBRL(porCartao.get(c.id) ?? 0)}</span>
              </Link>
            </li>
          ))}
          <li className="flex items-center gap-3 py-2">
            <Foto tamanho={32} vazio="💵" />
            <span className="flex-1">{FORA_DO_CARTAO}</span>
            <span className="tabular-nums">{formatBRL(porCartao.get(null) ?? 0)}</span>
          </li>
        </ul>
      </section>

      <section className="cartao">
        <h2 className="mb-2 font-semibold">Gastos do mês</h2>
        {parcelas.length === 0 ? (
          <p className="text-sm text-stone-500">Nenhum gasto neste mês. Toque em + para lançar.</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {parcelas.map((p) => (
              <li key={`${p.gastoId}-${p.numero}`}>
                <Link href={`/gastos/${p.gastoId}`} className="flex items-center gap-3 py-2 text-sm hover:text-marca">
                  <Foto url={fotosTipo.get(p.tipoId)} tamanho={32} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{p.descricao || p.tipoNome}</span>
                    <span className="block text-xs text-stone-500">
                      {p.cartaoNome ?? FORA_DO_CARTAO}
                      {rotuloParcela(p) && ` · ${rotuloParcela(p)}`}
                    </span>
                  </span>
                  <span className="tabular-nums">{formatBRL(p.valorCentavos)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link
        href="/gastos/novo"
        aria-label="Novo gasto"
        className="fixed bottom-24 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-marca text-3xl text-white shadow-lg hover:bg-marca-escura md:bottom-8 md:right-8"
      >
        +
      </Link>
    </div>
  )
}
