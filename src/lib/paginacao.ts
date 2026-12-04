export const TAMANHO_PAGINA = 1000

type Pagina<T> = { data: T[] | null; error: unknown }

/**
 * O Supabase devolve no máximo 1000 linhas por consulta, sem avisar.
 * Busca página por página (de, ate inclusivo) até vir uma página incompleta.
 * A consulta precisa ter ordenação estável (ex.: .order('id')).
 */
export async function buscarTodas<T>(pagina: (de: number, ate: number) => PromiseLike<Pagina<T>>): Promise<T[]> {
  const todas: T[] = []
  for (let de = 0; ; de += TAMANHO_PAGINA) {
    const { data, error } = await pagina(de, de + TAMANHO_PAGINA - 1)
    if (error) throw error
    const linhas = data ?? []
    todas.push(...linhas)
    if (linhas.length < TAMANHO_PAGINA) return todas
  }
}
