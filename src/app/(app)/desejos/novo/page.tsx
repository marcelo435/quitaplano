import Cabecalho from '@/components/Cabecalho'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarOpcoesGasto } from '@/lib/dados'
import FormDesejo from '../FormDesejo'

export default async function NovoDesejo() {
  const { supabase } = await exigirUsuario()
  const { tipos } = await carregarOpcoesGasto(supabase)
  return (
    <>
      <Cabecalho titulo="Quero comprar" voltar="/desejos" />
      <FormDesejo tipos={tipos} />
    </>
  )
}
