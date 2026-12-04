import Link from 'next/link'
import Cabecalho from '@/components/Cabecalho'
import Icone from '@/components/Icone'
import Foto from '@/components/Foto'
import NumeroAnimado from '@/components/NumeroAnimado'
import { exigirUsuario } from '@/lib/supabase/server'
import { urlsAssinadas } from '@/lib/dados'
import { progressoDesejo, resumoDesejos } from '@/lib/desejos'
import { formatBRL } from '@/lib/dinheiro'

const dataCurta = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`

export default async function PaginaDesejos() {
  const { supabase } = await exigirUsuario()
  const { data } = await supabase
    .from('desejos')
    .select('id, nome, preco_centavos, guardado_centavos, foto_path, comprado_em, tipos(nome), categorias(nome)')
    .order('created_at', { ascending: false })
  const desejos = data ?? []
  const urls = await urlsAssinadas(supabase, desejos.map((d) => d.foto_path))
  const abertos = desejos.filter((d) => !d.comprado_em)
  const comprados = desejos.filter((d) => d.comprado_em).sort((a, b) => b.comprado_em!.localeCompare(a.comprado_em!))
  const resumo = resumoDesejos(desejos)

  return (
    <>
      <Cabecalho titulo="Quero" acao={<Link href="/desejos/novo" className="botao"><Icone nome="mais" /> Novo</Link>} />

      {abertos.length === 0 ? (
        <div className="cartao text-center text-suave">
          <p>Nada na lista ainda.</p>
          <p className="text-sm">Anote aqui o que você quer comprar e acompanhe quanto já guardou.</p>
        </div>
      ) : (
        <>
          <section aria-label="Resumo da lista" className="mb-6 px-1">
            <p className="text-sm font-medium text-suave">
              Falta juntar para {resumo.quantidade} {resumo.quantidade === 1 ? 'item' : 'itens'}
            </p>
            <NumeroAnimado
              centavos={resumo.faltaCentavos}
              className="font-display mt-1 block text-[clamp(2.25rem,10vw,3rem)] font-extrabold leading-none text-marca"
            />
            <p className="mt-2 text-xs text-suave">
              Guardado {formatBRL(resumo.guardadoCentavos)} de {formatBRL(resumo.precoCentavos)}
            </p>
          </section>

          <ul className="space-y-3">
            {abertos.map((d, i) => {
              const { faltaCentavos, pct } = progressoDesejo(d.preco_centavos, d.guardado_centavos)
              const classificacao = [d.tipos?.nome, d.categorias?.nome].filter(Boolean).join(' / ')
              return (
                <li key={d.id} className="anima-item" style={{ '--i': i } as React.CSSProperties}>
                  <Link href={`/desejos/${d.id}`} className="cartao flex gap-3 transition hover:bg-painel-alto active:scale-[0.98]">
                    <Foto url={d.foto_path ? urls.get(d.foto_path) : null} tamanho={64} icone="presente" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-bold">{d.nome}</p>
                        <p className="shrink-0 font-bold">{formatBRL(d.preco_centavos)}</p>
                      </div>
                      {classificacao && <p className="truncate text-xs text-suave">{classificacao}</p>}
                      <div
                        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-painel-alto"
                        role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
                        aria-label={`Quanto já foi guardado para ${d.nome}`}
                      >
                        <div className="anima-barra h-full rounded-full bg-sec" style={{ width: `${pct}%`, '--i': i } as React.CSSProperties} />
                      </div>
                      <p className="mt-1 text-xs text-suave">
                        {faltaCentavos === 0 ? 'Já dá para comprar.' : `${pct}% guardado, faltam ${formatBRL(faltaCentavos)}`}
                      </p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}

      {comprados.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer font-bold text-suave">Já comprei ({comprados.length})</summary>
          <ul className="mt-3 divide-y divide-linha">
            {comprados.map((d) => (
              <li key={d.id}>
                <Link href={`/desejos/${d.id}`} className="flex items-center gap-3 py-2 text-sm text-suave hover:text-texto">
                  <Foto url={d.foto_path ? urls.get(d.foto_path) : null} tamanho={36} icone="presente" />
                  <span className="min-w-0 flex-1 truncate">{d.nome}</span>
                  <span className="shrink-0">em {dataCurta(d.comprado_em!)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  )
}
