import Link from 'next/link'
import Foto from '@/components/Foto'
import Icone from '@/components/Icone'
import MedidorOrcamento from '@/components/MedidorOrcamento'
import SeletorMes from '@/components/SeletorMes'
import GraficoPorTipo from '@/components/graficos/GraficoPorTipo'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarParcelas, carregarRendas, urlsAssinadas } from '@/lib/dados'
import { formatBRL } from '@/lib/dinheiro'
import { hojeISO, mesAtual, ultimoDiaDoMes, type Mes } from '@/lib/mes'
import { FORA_DO_CARTAO, resumoDoMes, totaisPorCartao } from '@/lib/resumo'
import { rotuloParcela } from '@/lib/fatura'
import { linkGasto } from '@/lib/navegacao'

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
  const porCartao = new Map<string | null, number>(totaisPorCartao(parcelas, mes).map((c) => [c.cartaoId, c.totalCentavos]))
  const temRenda = rendas.length > 0

  const atual = mes === mesAtual()
  const hoje = atual ? { dia: Number(hojeISO().slice(8, 10)), diasNoMes: ultimoDiaDoMes(mes) } : null
  const faturas = [
    ...(cartoes ?? []).map((c) => ({
      chave: c.id, nome: c.nome, href: `/cartoes/${c.id}` as string | null,
      fotoUrl: c.foto_path ? urls.get(c.foto_path) ?? null : null, totalCentavos: porCartao.get(c.id) ?? 0,
    })),
    { chave: 'fora', nome: FORA_DO_CARTAO, href: null, fotoUrl: null, totalCentavos: porCartao.get(null) ?? 0 },
  ]

  return (
    <div className="space-y-7">
      <SeletorMes mes={mes} />
      <MedidorOrcamento mes={mes} {...resumo} hoje={hoje} />
      {!temRenda && (
        <Link href="/renda" className="aviso block text-center font-semibold">Informe sua renda para ver quanto sobra</Link>
      )}

      <section aria-labelledby="titulo-faturas">
        <h2 id="titulo-faturas" className="titulo-secao">Faturas do mês</h2>
        <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {faturas.map((f, i) => {
            const conteudo = (
              <>
                <Foto url={f.fotoUrl} tamanho={30} icone={f.href ? 'cartao' : 'dinheiro'} />
                <span className="mt-3 block truncate text-sm text-suave">{f.nome}</span>
                <span className="font-display block text-lg font-bold">{formatBRL(f.totalCentavos)}</span>
              </>
            )
            return (
              <li key={f.chave} className="anima-item w-40 shrink-0 snap-start" style={{ '--i': i } as React.CSSProperties}>
                {f.href ? (
                  <Link href={f.href} className="cartao block h-full transition hover:bg-painel-alto active:scale-[0.97]">{conteudo}</Link>
                ) : (
                  <div className="cartao h-full">{conteudo}</div>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="cartao">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="titulo-secao mb-0">Gasto por tipo</h2>
          <Link href={`/graficos?mes=${mes}`} className="text-sm font-semibold text-sec hover:underline">Ver gráficos</Link>
        </div>
        <GraficoPorTipo parcelas={parcelas} mes={mes} fotos={fotosTipo} paginaGraficos={`/graficos?mes=${mes}`} />
      </section>

      <section aria-labelledby="titulo-gastos">
        <h2 id="titulo-gastos" className="titulo-secao">Gastos do mês</h2>
        {parcelas.length === 0 ? (
          <div className="cartao text-sm text-suave">Nenhum gasto neste mês. Toque no + para lançar.</div>
        ) : (
          <ul className="cartao space-y-0.5 py-2">
            {parcelas.map((p, i) => (
              <li key={`${p.gastoId}-${p.numero}`} className="anima-item" style={{ '--i': i } as React.CSSProperties}>
                <Link href={linkGasto(p.gastoId, `/?mes=${mes}`)} className="linha-toque flex items-center gap-3 py-2.5 text-sm">
                  <Foto url={fotosTipo.get(p.tipoId)} tamanho={36} nome={p.tipoNome} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.descricao || p.tipoNome}</span>
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-suave">
                      {p.categoriaNome && <span className="etiqueta">{p.categoriaNome}</span>}
                      {rotuloParcela(p) && <span className="etiqueta">{rotuloParcela(p)}</span>}
                      <span className="truncate">{p.cartaoNome ?? FORA_DO_CARTAO}</span>
                    </span>
                  </span>
                  <span className="font-bold">{formatBRL(p.valorCentavos)}</span>
                  <Icone nome="avancar" className="-ml-1 h-4 w-4 shrink-0 text-apagado" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
