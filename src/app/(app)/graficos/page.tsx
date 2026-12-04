import Link from 'next/link'
import Cabecalho from '@/components/Cabecalho'
import SeletorMes from '@/components/SeletorMes'
import GraficoEvolucao from '@/components/graficos/GraficoEvolucao'
import GraficoPorCartao from '@/components/graficos/GraficoPorCartao'
import GraficoDoTipo from '@/components/graficos/GraficoDoTipo'
import GraficoPorCategoria from '@/components/graficos/GraficoPorCategoria'
import GraficoPorTipo from '@/components/graficos/GraficoPorTipo'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarParcelas, carregarRendas, mesesEntre, urlsAssinadas } from '@/lib/dados'
import { formatBRL } from '@/lib/dinheiro'
import { addMeses, mesAtual, mesCurto, nomeMes } from '@/lib/mes'
import { evolucao, seriesPorTipo, temCategoria } from '@/lib/resumo'

export default async function PaginaGraficos({ searchParams }: PageProps<'/graficos'>) {
  const sp = await searchParams
  const periodo = sp.periodo === '12' ? 12 : 6
  const atual = mesAtual()
  const mes = typeof sp.mes === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.mes) ? sp.mes : atual
  const inicio = addMeses(atual, -(periodo - 1))
  // Os gráficos de cada tipo mostram os meses do período que terminam no mês escolhido.
  const inicioTipos = addMeses(mes, -(periodo - 1))
  const de = inicioTipos < inicio ? inicioTipos : inicio
  const ate = mes > atual ? mes : atual

  const { supabase } = await exigirUsuario()
  const [parcelas, rendas, { data: tipos }, { data: cartoes }] = await Promise.all([
    carregarParcelas(supabase, de, ate),
    carregarRendas(supabase),
    supabase.from('tipos').select('id, nome, foto_path, categorias(id, nome)').order('nome'),
    supabase.from('cartoes').select('id, foto_path'),
  ])
  const urls = await urlsAssinadas(supabase, [...(tipos ?? []), ...(cartoes ?? [])].map((x) => x.foto_path))
  const foto = (p: string | null) => (p ? urls.get(p) ?? null : null)
  const fotosTipo = new Map((tipos ?? []).map((t) => [t.id, foto(t.foto_path)]))
  const fotosCartao = new Map((cartoes ?? []).map((c) => [c.id, foto(c.foto_path)]))

  const pontos = evolucao(parcelas, rendas, mesesEntre(inicio, atual)).map((p) => ({ ...p, rotulo: mesCurto(p.mes) }))
  const series = seriesPorTipo(parcelas, tipos ?? [], mesesEntre(inicioTipos, mes))
  const extraPeriodo = `&periodo=${periodo}`

  return (
    <>
      <Cabecalho titulo="Gráficos" />
      <div className="space-y-5">
        <section className="cartao">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="titulo-secao mb-0">Gasto x renda</h2>
            <div className="flex rounded-xl bg-painel-alto p-1 text-sm" role="group" aria-label="Período">
              {[6, 12].map((n) => (
                <Link
                  key={n}
                  href={`/graficos?periodo=${n}&mes=${mes}`}
                  aria-current={periodo === n ? 'true' : undefined}
                  className={`rounded-lg px-3 py-1 ${periodo === n ? 'bg-painel font-semibold shadow-sm' : 'text-suave'}`}
                >
                  {n} meses
                </Link>
              ))}
            </div>
          </div>
          <GraficoEvolucao dados={pontos} />
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-suave">Ver tabela</summary>
            <table className="mt-2 w-full tabular-nums">
              <thead className="text-left text-xs text-suave">
                <tr><th className="py-1 font-medium">Mês</th><th className="py-1 text-right font-medium">Gasto</th><th className="py-1 text-right font-medium">Renda</th><th className="py-1 text-right font-medium">Sobra</th></tr>
              </thead>
              <tbody className="divide-y divide-linha">
                {pontos.map((p) => (
                  <tr key={p.mes}>
                    <td className="py-1">{p.rotulo}</td>
                    <td className="py-1 text-right">{formatBRL(p.gastoCentavos)}</td>
                    <td className="py-1 text-right">{formatBRL(p.rendaCentavos)}</td>
                    <td className={`py-1 text-right ${p.rendaCentavos - p.gastoCentavos < 0 ? 'text-alerta' : ''}`}>{formatBRL(p.rendaCentavos - p.gastoCentavos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </section>

        <SeletorMes mes={mes} base="/graficos" extra={extraPeriodo} />

        <section className="cartao">
          <h2 className="titulo-secao">Gasto por tipo</h2>
          <GraficoPorTipo parcelas={parcelas} mes={mes} fotos={fotosTipo} />
        </section>

        {temCategoria(parcelas, mes) && (
          <section className="cartao">
            <h2 className="titulo-secao">Gasto por categoria</h2>
            <GraficoPorCategoria parcelas={parcelas} mes={mes} fotos={fotosTipo} />
          </section>
        )}

        <section className="cartao">
          <h2 className="titulo-secao">Gasto por cartão</h2>
          <GraficoPorCartao parcelas={parcelas} mes={mes} fotos={fotosCartao} />
        </section>

        <section aria-labelledby="titulo-cada-tipo" className="space-y-3 pt-3">
          <div>
            <h2 id="titulo-cada-tipo" className="font-display text-xl font-extrabold">Cada tipo</h2>
            <p className="text-sm text-suave">
              Um gráfico para cada tipo e cada categoria, nos {periodo} meses até {nomeMes(mes)}. Tipos e categorias novos entram aqui sozinhos.
            </p>
          </div>
          {series.length ? (
            series.map((serie) => (
              <GraficoDoTipo key={serie.tipoId} serie={serie} mes={mes} fotoUrl={fotosTipo.get(serie.tipoId)} href={`/tipos/${serie.tipoId}`} />
            ))
          ) : (
            <p className="cartao text-sm text-suave">
              Crie um tipo em <Link href="/tipos/novo" className="font-semibold text-sec hover:underline">Tipos</Link> para ver os gráficos aqui.
            </p>
          )}
        </section>
      </div>
    </>
  )
}
