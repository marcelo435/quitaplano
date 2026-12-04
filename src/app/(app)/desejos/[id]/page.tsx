import { notFound } from 'next/navigation'
import BotaoAcao from '@/components/BotaoAcao'
import BotaoExcluir from '@/components/BotaoExcluir'
import Cabecalho from '@/components/Cabecalho'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarOpcoesGasto, urlsAssinadas } from '@/lib/dados'
import FormDesejo from '../FormDesejo'
import { excluirDesejo, marcarComprado, voltarParaLista } from '../actions'

export default async function EditarDesejo({ params }: PageProps<'/desejos/[id]'>) {
  const { id } = await params
  const { supabase } = await exigirUsuario()
  const [{ data: desejo }, { tipos }] = await Promise.all([
    supabase.from('desejos')
      .select('id, nome, preco_centavos, guardado_centavos, tipo_id, categoria_id, foto_path, comprado_em')
      .eq('id', id).maybeSingle(),
    carregarOpcoesGasto(supabase),
  ])
  if (!desejo) notFound()
  const urls = await urlsAssinadas(supabase, [desejo.foto_path])

  return (
    <>
      <Cabecalho titulo={desejo.nome} voltar="/desejos" />
      <div className="space-y-4">
        {desejo.comprado_em ? (
          <div className="aviso flex items-center justify-between gap-3">
            <span>Você marcou como comprado.</span>
            <BotaoAcao acao={voltarParaLista.bind(null, desejo.id)} rotulo="Voltar para a lista" pendente="Voltando…" classe="botao-sec" />
          </div>
        ) : (
          <BotaoAcao acao={marcarComprado.bind(null, desejo.id)} rotulo="Comprei! Lançar como gasto" pendente="Marcando…" />
        )}
        <FormDesejo tipos={tipos} desejo={desejo} fotoUrl={desejo.foto_path ? urls.get(desejo.foto_path) : null} />
        <BotaoExcluir acao={excluirDesejo.bind(null, desejo.id)} confirmacao={`Excluir “${desejo.nome}” da lista?`} rotulo="Excluir da lista" />
      </div>
    </>
  )
}
