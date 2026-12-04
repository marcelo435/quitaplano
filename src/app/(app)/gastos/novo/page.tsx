import Link from 'next/link'
import Cabecalho from '@/components/Cabecalho'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarOpcoesGasto } from '@/lib/dados'
import { hojeISO } from '@/lib/mes'
import FormGasto from '../FormGasto'

export default async function NovoGasto({ searchParams }: PageProps<'/gastos/novo'>) {
  const { cartao } = await searchParams
  const { supabase } = await exigirUsuario()
  const { tipos, cartoes } = await carregarOpcoesGasto(supabase)

  return (
    <>
      <Cabecalho titulo="Novo gasto" voltar="/" />
      {tipos.length === 0 ? (
        <div className="cartao space-y-3 text-center">
          <p className="text-stone-700">Para lançar gastos, crie pelo menos um tipo (ex.: Mercado).</p>
          <Link href="/tipos/novo" className="botao">Crie um tipo primeiro</Link>
        </div>
      ) : (
        <FormGasto tipos={tipos} cartoes={cartoes} hoje={hojeISO()} cartaoInicial={typeof cartao === 'string' ? cartao : null} />
      )}
    </>
  )
}
