'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { exigirUsuario } from '@/lib/supabase/server'
import { removerFoto } from '@/lib/imagem'
import { parseValorBRL, parseValorOuZeroBRL } from '@/lib/dinheiro'
import { gerarParcelas, MAX_PARCELAS, precisaRegerarParcelas, type RegraCartao } from '@/lib/fatura'
import { dataValida, mesDeData, mesParaData } from '@/lib/mes'
import { linkGasto, voltarSeguro } from '@/lib/navegacao'
import { enviandoFoto, MSG_AGUARDE_FOTO, texto, type EstadoForm } from '@/lib/form'

export async function salvarGasto(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  if (enviandoFoto(fd)) return { erro: MSG_AGUARDE_FOTO }
  const { supabase } = await exigirUsuario()

  const id = texto(fd, 'id') || null
  const descricao = texto(fd, 'descricao')
  const tipoId = texto(fd, 'tipo_id')
  const categoriaId = texto(fd, 'categoria_id') || null
  const fotoPath = texto(fd, 'foto_path') || null
  if (!tipoId) return { erro: 'Escolha um tipo.' }

  const atual = id
    ? (await supabase.from('gastos')
        .select('valor_centavos, data_compra, cartao_id, num_parcelas, parcela_inicial, foto_path, encerrado_na_parcela')
        .eq('id', id).single()).data
    : null
  if (id && !atual) return { erro: 'Gasto não encontrado.' }
  const encerrado = atual?.encerrado_na_parcela != null

  // Gasto encerrado: campos de parcelamento ficam travados (não vêm no form).
  const valorCentavos = encerrado ? atual!.valor_centavos : parseValorBRL(texto(fd, 'valor'))
  const dataCompra = encerrado ? atual!.data_compra : texto(fd, 'data_compra')
  const cartaoId = encerrado ? atual!.cartao_id : texto(fd, 'cartao_id') || null
  const numParcelas = encerrado ? atual!.num_parcelas : Number(texto(fd, 'num_parcelas') || '1')
  const parcelaInicial = encerrado ? atual!.parcela_inicial : Number(texto(fd, 'parcela_inicial') || '1')

  if (valorCentavos === null) return { erro: 'Valor inválido.' }
  if (!dataValida(dataCompra)) return { erro: 'Data inválida.' }
  if (!Number.isInteger(numParcelas) || numParcelas < 1 || numParcelas > MAX_PARCELAS) {
    return { erro: `Parcelas devem ser entre 1 e ${MAX_PARCELAS}.` }
  }
  if (!Number.isInteger(parcelaInicial) || parcelaInicial < 1 || parcelaInicial > numParcelas) {
    return { erro: `A parcela atual deve ser entre 1 e ${numParcelas}.` }
  }

  const depois = { valorCentavos, dataCompra, cartaoId, numParcelas, parcelaInicial }
  const regerar = !atual || precisaRegerarParcelas(
    { valorCentavos: atual.valor_centavos, dataCompra: atual.data_compra, cartaoId: atual.cartao_id, numParcelas: atual.num_parcelas, parcelaInicial: atual.parcela_inicial },
    depois,
  )

  let parcelas: { numero: number; valor_centavos: number; mes_referencia: string }[] | null = null
  let mesDestino: string | null = null
  if (regerar) {
    let cartao: RegraCartao | null = null
    if (cartaoId) {
      const { data: c } = await supabase.from('cartoes').select('dia_fechamento, dia_vencimento').eq('id', cartaoId).single()
      if (!c) return { erro: 'Cartão não encontrado.' }
      cartao = { diaFechamento: c.dia_fechamento, diaVencimento: c.dia_vencimento }
    }
    try {
      const geradas = gerarParcelas({ valorCentavos, dataCompra, numParcelas, cartao, parcelaInicial })
      parcelas = geradas.map((p) => ({ numero: p.numero, valor_centavos: p.valorCentavos, mes_referencia: mesParaData(p.mesReferencia) }))
      mesDestino = geradas[parcelaInicial - 1].mesReferencia
    } catch {
      return { erro: 'Valor pequeno demais para esse número de parcelas.' }
    }
  }

  const { data: gastoId, error } = await supabase.rpc('salvar_gasto', {
    p_id: id as string,
    p_descricao: descricao,
    p_valor_centavos: valorCentavos,
    p_data_compra: dataCompra,
    p_foto_path: fotoPath as string,
    p_tipo_id: tipoId,
    p_cartao_id: cartaoId as string,
    p_num_parcelas: numParcelas,
    p_parcelas: parcelas as unknown as string,
    p_categoria_id: categoriaId as string,
    p_parcela_inicial: parcelaInicial,
  })
  if (error) {
    if (error.code === '23503' && categoriaId) return { erro: 'Essa categoria não é do tipo escolhido.' }
    if (error.message.includes('gasto encerrado')) return { erro: 'Este parcelamento foi encerrado; valor, data, cartão e parcelas não podem mudar.' }
    return { erro: 'Não foi possível salvar o gasto.' }
  }
  if (atual?.foto_path && atual.foto_path !== fotoPath) await removerFoto(supabase, atual.foto_path)

  if (!mesDestino) {
    const { data: p1 } = await supabase.from('parcelas').select('mes_referencia')
      .eq('gasto_id', gastoId).gte('numero', parcelaInicial).order('numero').limit(1).maybeSingle()
    mesDestino = p1 ? mesDeData(p1.mes_referencia) : mesDeData(dataCompra)
  }
  revalidatePath('/', 'layout')
  if (id) {
    // Editou: volta para a ficha do gasto, que lembra de onde a pessoa veio.
    const de = voltarSeguro(texto(fd, 'de'), '')
    redirect(de ? linkGasto(id, de) : `/gastos/${id}`)
  }
  redirect(`/?mes=${mesDestino}`)
}

export async function excluirGasto(id: string): Promise<EstadoForm> {
  const { supabase } = await exigirUsuario()
  const { data: antigo } = await supabase.from('gastos').select('foto_path').eq('id', id).single()
  const { error } = await supabase.from('gastos').delete().eq('id', id)
  if (error) return { erro: 'Não foi possível excluir o gasto.' }
  await removerFoto(supabase, antigo?.foto_path)
  revalidatePath('/', 'layout')
  redirect('/')
}

export async function encerrarParcelamento(gastoId: string, aPartir: number, valorQuitacao: string): Promise<EstadoForm> {
  const quitacao = parseValorOuZeroBRL(valorQuitacao)
  if (quitacao === null) return { erro: 'Valor inválido.' }
  const { supabase } = await exigirUsuario()
  const { error } = await supabase.rpc('encerrar_parcelamento', {
    p_gasto_id: gastoId,
    p_a_partir: aPartir,
    p_valor_quitacao_centavos: quitacao,
  })
  if (error) return { erro: 'Não foi possível encerrar o parcelamento.' }
  revalidatePath('/', 'layout')
  redirect(`/gastos/${gastoId}`)
}
