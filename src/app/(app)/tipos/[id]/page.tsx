import { notFound } from 'next/navigation'
import BotaoExcluir from '@/components/BotaoExcluir'
import Cabecalho from '@/components/Cabecalho'
import { exigirUsuario } from '@/lib/supabase/server'
import { urlsAssinadas } from '@/lib/dados'
import FormTipo from '../FormTipo'
import { excluirTipo } from '../actions'

export default async function EditarTipo({ params }: PageProps<'/tipos/[id]'>) {
  const { id } = await params
  const { supabase } = await exigirUsuario()
  const { data: tipo } = await supabase.from('tipos').select('id, nome, foto_path').eq('id', id).maybeSingle()
  if (!tipo) notFound()
  const urls = await urlsAssinadas(supabase, [tipo.foto_path])

  return (
    <>
      <Cabecalho titulo="Editar tipo" voltar="/tipos" />
      <div className="space-y-4">
        <FormTipo tipo={tipo} fotoUrl={tipo.foto_path ? urls.get(tipo.foto_path) : null} />
        <BotaoExcluir acao={excluirTipo.bind(null, tipo.id)} confirmacao={`Excluir o tipo “${tipo.nome}”?`} rotulo="Excluir tipo" />
      </div>
    </>
  )
}
