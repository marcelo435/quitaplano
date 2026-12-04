import Cabecalho from '@/components/Cabecalho'
import BotaoExcluir from '@/components/BotaoExcluir'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarRendas } from '@/lib/dados'
import { formatBRL } from '@/lib/dinheiro'
import { mesAtual, nomeMes } from '@/lib/mes'
import { rendaDoMes } from '@/lib/resumo'
import { sair } from '@/app/login/actions'
import FormRenda from './FormRenda'
import { excluirRenda } from './actions'

export default async function PaginaRenda() {
  const { supabase, user } = await exigirUsuario()
  const rendas = await carregarRendas(supabase)
  const atual = mesAtual()

  return (
    <>
      <Cabecalho titulo="Renda" />
      <div className="space-y-5">
        <FormRenda mesPadrao={atual} valorAtual={rendaDoMes(rendas, atual)} />

        {rendas.length > 0 && (
          <section className="cartao">
            <h2 className="mb-2 font-semibold">Histórico</h2>
            <ul className="divide-y divide-stone-100 text-sm">
              {rendas.map((r) => (
                <li key={r.mes} className="flex items-center justify-between gap-3 py-2">
                  <span>A partir de {nomeMes(r.mes)}</span>
                  <span className="flex items-center gap-3">
                    <span className="tabular-nums font-medium">{formatBRL(r.valorCentavos)}</span>
                    <span className="w-20">
                      <BotaoExcluir acao={excluirRenda.bind(null, r.mes)} confirmacao={`Remover a renda de ${nomeMes(r.mes)}?`} rotulo="Remover" />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="cartao flex items-center justify-between gap-3 text-sm">
          <span className="min-w-0 truncate text-stone-600">{user.email}</span>
          <form action={sair}><button className="botao-sec">Sair</button></form>
        </section>
      </div>
    </>
  )
}
