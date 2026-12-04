/** Caminho de "voltar" vindo da URL: só aceita caminho interno do app (evita mandar a pessoa para outro site). */
export function voltarSeguro(valor: unknown, padrao: string): string {
  if (typeof valor !== 'string') return padrao
  if (!valor.startsWith('/') || valor.startsWith('//') || valor.includes('\\')) return padrao
  return valor
}

/** Link para a ficha de um gasto que sabe voltar para a tela de onde veio. */
export function linkGasto(gastoId: string, de: string): string {
  return `/gastos/${gastoId}?de=${encodeURIComponent(de)}`
}
