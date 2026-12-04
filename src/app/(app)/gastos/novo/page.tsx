import Link from 'next/link'
import Cabecalho from '@/components/Cabecalho'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarOpcoesGasto } from '@/lib/dados'
import { hojeISO } from '@/lib/mes'
import FormGasto from '../FormGasto'

export default async function NovoGasto({ searchParams }: PageProps<'/gastos/novo'>) {
  const { cartao, desejo: desejoId } = await searchParams
  const { supabase } = await exigirUsuario()
  const [{ tipos, cartoes }, { data: desejo }] = await Promise.all([
    carregarOpcoesGasto(supabase),
    typeof desejoId === 'string'
      ? supabase.from('desejos').select('nome, preco_centavos, tipo_id, categoria_id').eq('id', desejoId).maybeSingle()
      : Promise.resolve({ data: null }),
  ])
  const sugestao = desejo
    ? { descricao: desejo.nome, valorCentavos: desejo.preco_centavos, tipoId: desejo.tipo_id, categoriaId: desejo.categoria_id }
    : undefined

  return (
    <>
      <Cabecalho titulo="Novo gasto" voltar={desejo ? '/desejos' : '/'} />
      {desejo && <p className="aviso mb-4">“{desejo.nome}” foi marcado como comprado. Confira o valor pago e salve o gasto.</p>}
      {tipos.length === 0 ? (
        <div className="cartao space-y-3 text-center">
          <p className="text-suave">Para lançar gastos, crie pelo menos um tipo (ex.: Mercado).</p>
          <Link href="/tipos/novo" className="botao">Crie um tipo primeiro</Link>
        </div>
      ) : (
        <FormGasto tipos={tipos} cartoes={cartoes} hoje={hojeISO()} cartaoInicial={typeof cartao === 'string' ? cartao : null} sugestao={sugestao} />
      )}
    </>
  )
}
