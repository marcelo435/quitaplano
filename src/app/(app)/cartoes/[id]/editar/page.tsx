import { notFound } from 'next/navigation'
import BotaoExcluir from '@/components/BotaoExcluir'
import Cabecalho from '@/components/Cabecalho'
import { exigirUsuario } from '@/lib/supabase/server'
import { urlsAssinadas } from '@/lib/dados'
import FormCartao from '../../FormCartao'
import { excluirCartao } from '../../actions'

export default async function EditarCartao({ params }: PageProps<'/cartoes/[id]/editar'>) {
  const { id } = await params
  const { supabase } = await exigirUsuario()
  const { data: cartao } = await supabase.from('cartoes').select('*').eq('id', id).maybeSingle()
  if (!cartao) notFound()
  const urls = await urlsAssinadas(supabase, [cartao.foto_path])
  return (
    <>
      <Cabecalho titulo="Editar cartão" voltar={`/cartoes/${id}`} />
      <div className="space-y-4">
        <FormCartao cartao={cartao} fotoUrl={cartao.foto_path ? urls.get(cartao.foto_path) : null} />
        <BotaoExcluir acao={excluirCartao.bind(null, id)} confirmacao={`Excluir o cartão “${cartao.nome}”?`} rotulo="Excluir cartão" />
      </div>
    </>
  )
}
