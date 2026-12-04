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
    <div className="space-y-6">
      <SeletorMes mes={mes} />
      <MedidorOrcamento mes={mes} {...resumo} />
      {!temRenda && (
        <Link href="/renda" className="aviso block text-center font-semibold">Informe sua renda para ver quanto sobra</Link>
      )}

      <section className="cartao">
        <h2 className="titulo-secao">Gasto por tipo</h2>
        <GraficoPorTipo parcelas={parcelas} mes={mes} fotos={fotosTipo} />
      </section>

      <section className="cartao">
        <h2 className="titulo-secao mb-1">Faturas do mês</h2>
        <ul className="divide-y divide-linha">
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
        <h2 className="titulo-secao mb-1">Gastos do mês</h2>
        {parcelas.length === 0 ? (
          <p className="text-sm text-suave">Nenhum gasto neste mês. Toque em + para lançar.</p>
        ) : (
          <ul className="divide-y divide-linha">
            {parcelas.map((p) => (
              <li key={`${p.gastoId}-${p.numero}`}>
                <Link href={`/gastos/${p.gastoId}`} className="flex items-center gap-3 py-2 text-sm hover:text-marca">
                  <Foto url={fotosTipo.get(p.tipoId)} tamanho={32} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{p.descricao || p.tipoNome}</span>
                    <span className="mt-0.5 flex items-center gap-2 text-xs text-suave">
                      {p.categoriaNome && (
                        <span className="shrink-0 rounded-md px-1.5 py-0.5 font-semibold text-texto ring-1 ring-linha">{p.categoriaNome}</span>
                      )}
                      <span className="truncate">{p.cartaoNome ?? FORA_DO_CARTAO}</span>
                      {rotuloParcela(p) && (
                        <span className="shrink-0 rounded-md bg-painel-alto px-1.5 py-0.5 font-semibold text-texto">{rotuloParcela(p)}</span>
                      )}
                    </span>
                  </span>
                  <span className="font-semibold">{formatBRL(p.valorCentavos)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link
        href="/gastos/novo"
        aria-label="Novo gasto"
        className="fixed bottom-24 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-marca text-sobre-marca shadow-[0_8px_24px_-6px_rgba(232,184,74,0.55)] hover:bg-marca-clara md:bottom-8 md:right-8"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
      </Link>
    </div>
  )
}
