import { notFound } from 'next/navigation'
import Cabecalho from '@/components/Cabecalho'
import { exigirUsuario } from '@/lib/supabase/server'
import { carregarOpcoesGasto, urlsAssinadas } from '@/lib/dados'
import { hojeISO } from '@/lib/mes'
import { linkGasto, voltarSeguro } from '@/lib/navegacao'
import FormGasto from '../../FormGasto'

export default async function EditarGasto({ params, searchParams }: PageProps<'/gastos/[id]/editar'>) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const { supabase } = await exigirUsuario()
  const [{ data: gasto }, opcoes] = await Promise.all([
    supabase.from('gastos')
      .select('id, descricao, valor_centavos, data_compra, tipo_id, categoria_id, cartao_id, num_parcelas, parcela_inicial, foto_path, encerrado_na_parcela')
      .eq('id', id).maybeSingle(),
    carregarOpcoesGasto(supabase),
  ])
  if (!gasto) notFound()
  const urls = await urlsAssinadas(supabase, [gasto.foto_path])
  const de = voltarSeguro(sp.de, '')

  return (
    <>
      <Cabecalho titulo="Editar gasto" voltar={de ? linkGasto(gasto.id, de) : `/gastos/${gasto.id}`} />
      <FormGasto
        tipos={opcoes.tipos}
        cartoes={opcoes.cartoes}
        hoje={hojeISO()}
        gasto={gasto}
        fotoUrl={gasto.foto_path ? urls.get(gasto.foto_path) : null}
        voltarPara={de}
      />
    </>
  )
}
