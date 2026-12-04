import Link from 'next/link'
import Cabecalho from '@/components/Cabecalho'
import Icone, { type NomeIcone } from '@/components/Icone'
import { corLegivel } from '@/lib/cor'
import { exigirUsuario } from '@/lib/supabase/server'
import { sair } from '@/app/login/actions'
import SeletorCor from './SeletorCor'

const ATALHOS: { href: string; rotulo: string; detalhe: string; icone: NomeIcone }[] = [
  { href: '/graficos', rotulo: 'Gráficos', detalhe: 'Evolução, tipos, categorias e cartões', icone: 'grafico' },
  { href: '/tipos', rotulo: 'Tipos e categorias', detalhe: 'Como seus gastos são separados', icone: 'etiqueta' },
  { href: '/renda', rotulo: 'Renda', detalhe: 'Quanto entra por mês', icone: 'renda' },
]

export default async function PaginaMais() {
  const { user } = await exigirUsuario()
  return (
    <>
      <Cabecalho titulo="Mais" />
      <div className="space-y-7">
        <ul className="cartao space-y-0.5 py-2 md:hidden">
          {ATALHOS.map((a, i) => (
            <li key={a.href} className="anima-item" style={{ '--i': i } as React.CSSProperties}>
              <Link href={a.href} className="linha-toque flex items-center gap-3 py-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sec/15 text-sec"><Icone nome={a.icone} /></span>
                <span className="flex-1">
                  <span className="block font-semibold">{a.rotulo}</span>
                  <span className="text-sm text-suave">{a.detalhe}</span>
                </span>
                <Icone nome="avancar" className="h-4 w-4 text-apagado" />
              </Link>
            </li>
          ))}
        </ul>

        <section className="cartao" aria-labelledby="titulo-cor">
          <h2 id="titulo-cor" className="titulo-secao mb-1">Cor do app</h2>
          <p className="mb-4 text-sm text-suave">Pinta os botões, o valor do mês, as barras, os gráficos e o menu. Vale só para você.</p>
          <SeletorCor atual={corLegivel(user.user_metadata?.cor_secundaria)} />
        </section>

        <form action={sair} className="md:hidden">
          <button className="botao-sec w-full"><Icone nome="sair" /> Sair da conta</button>
        </form>
      </div>
    </>
  )
}
