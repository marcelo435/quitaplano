import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/db'
import { BUCKET_FOTOS } from './imagem'
import { addMeses, mesDeData, mesParaData, type Mes } from './mes'
import { buscarTodas } from './paginacao'
import type { ParcelaComInfo, Renda } from './resumo'

/** Gera URLs assinadas (1 h) para as fotos privadas. Chave = path. */
export async function urlsAssinadas(supabase: SupabaseClient, paths: (string | null | undefined)[]) {
  const unicos = [...new Set(paths.filter((p): p is string => !!p))]
  const mapa = new Map<string, string>()
  if (!unicos.length) return mapa
  const { data } = await supabase.storage.from(BUCKET_FOTOS).createSignedUrls(unicos, 3600)
  data?.forEach((d) => { if (d.path && d.signedUrl) mapa.set(d.path, d.signedUrl) })
  return mapa
}

export type Cliente = SupabaseClient<Database>

export type ParcelaFatura = {
  gastoId: string
  descricao: string
  numero: number
  numParcelas: number
  encerradoNaParcela: number | null
  valorCentavos: number
  tipoNome: string
}
export type Fatura = { mes: Mes; totalCentavos: number; parcelas: ParcelaFatura[] }

export function mesesEntre(de: Mes, ate: Mes): Mes[] {
  const meses: Mes[] = []
  for (let m = de; m <= ate; m = addMeses(m, 1)) meses.push(m)
  return meses
}

export async function carregarFaturasCartao(supabase: Cliente, cartaoId: string, de: Mes, ate: Mes): Promise<Fatura[]> {
  const data = await buscarTodas((i, f) =>
    supabase
      .from('parcelas')
      .select('id, gasto_id, numero, valor_centavos, mes_referencia, gastos!inner(descricao, num_parcelas, encerrado_na_parcela, cartao_id, data_compra, tipos(nome))')
      .eq('gastos.cartao_id', cartaoId)
      .gte('mes_referencia', mesParaData(de))
      .lte('mes_referencia', mesParaData(ate))
      .order('id')
      .range(i, f),
  )

  const porMes = new Map<Mes, Fatura>(mesesEntre(de, ate).map((m) => [m, { mes: m, totalCentavos: 0, parcelas: [] }]))
  const ordenadas = [...(data ?? [])].sort((a, b) => b.gastos.data_compra.localeCompare(a.gastos.data_compra))
  for (const p of ordenadas) {
    const f = porMes.get(mesDeData(p.mes_referencia))
    if (!f) continue
    f.totalCentavos += p.valor_centavos
    f.parcelas.push({
      gastoId: p.gasto_id,
      descricao: p.gastos.descricao,
      numero: p.numero,
      numParcelas: p.gastos.num_parcelas,
      encerradoNaParcela: p.gastos.encerrado_na_parcela,
      valorCentavos: p.valor_centavos,
      tipoNome: p.gastos.tipos?.nome ?? '',
    })
  }
  return [...porMes.values()]
}

/** Tipos (com URL da foto) e cartões para o formulário de gasto. */
export async function carregarOpcoesGasto(supabase: Cliente) {
  const [{ data: tipos }, { data: cartoes }] = await Promise.all([
    supabase.from('tipos').select('id, nome, foto_path, categorias(id, nome)').order('nome').order('nome', { referencedTable: 'categorias' }),
    supabase.from('cartoes').select('id, nome, dia_fechamento, dia_vencimento').order('nome'),
  ])
  const urls = await urlsAssinadas(supabase, (tipos ?? []).map((t) => t.foto_path))
  return {
    tipos: (tipos ?? []).map((t) => ({ id: t.id, nome: t.nome, fotoUrl: t.foto_path ? urls.get(t.foto_path) ?? null : null, categorias: t.categorias })),
    cartoes: cartoes ?? [],
  }
}

export type ParcelaDetalhe = ParcelaComInfo & {
  gastoId: string
  descricao: string
  numero: number
  numParcelas: number
  encerradoNaParcela: number | null
  dataCompra: string
}

export async function carregarParcelas(supabase: Cliente, de: Mes, ate: Mes): Promise<ParcelaDetalhe[]> {
  const data = await buscarTodas((i, f) =>
    supabase
      .from('parcelas')
      .select('id, gasto_id, numero, valor_centavos, mes_referencia, gastos!inner(descricao, num_parcelas, encerrado_na_parcela, data_compra, tipo_id, cartao_id, categoria_id, tipos(nome), cartoes(nome), categorias(nome))')
      .gte('mes_referencia', mesParaData(de))
      .lte('mes_referencia', mesParaData(ate))
      .order('id')
      .range(i, f),
  )
  return (data ?? [])
    .map((p) => ({
      valorCentavos: p.valor_centavos,
      mesReferencia: mesDeData(p.mes_referencia),
      tipoId: p.gastos.tipo_id,
      tipoNome: p.gastos.tipos?.nome ?? '',
      cartaoId: p.gastos.cartao_id,
      cartaoNome: p.gastos.cartoes?.nome ?? null,
      categoriaId: p.gastos.categoria_id,
      categoriaNome: p.gastos.categorias?.nome ?? null,
      gastoId: p.gasto_id,
      descricao: p.gastos.descricao,
      numero: p.numero,
      numParcelas: p.gastos.num_parcelas,
      encerradoNaParcela: p.gastos.encerrado_na_parcela,
      dataCompra: p.gastos.data_compra,
    }))
    .sort((a, b) => b.dataCompra.localeCompare(a.dataCompra) || a.gastoId.localeCompare(b.gastoId))
}

export async function carregarRendas(supabase: Cliente): Promise<Renda[]> {
  const { data, error } = await supabase.from('rendas').select('mes, valor_centavos').order('mes', { ascending: false })
  if (error) throw error
  return (data ?? []).map((r) => ({ mes: mesDeData(r.mes), valorCentavos: r.valor_centavos }))
}
