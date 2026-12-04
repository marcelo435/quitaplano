const ORIGEM_FALSA = 'http://app.invalido'

/** Caminho de "voltar" vindo da URL: só aceita caminho interno do app (evita mandar a pessoa para outro site). */
export function voltarSeguro(valor: unknown, padrao: string): string {
  if (typeof valor !== 'string') return padrao
  // Barra invertida e caracteres de controle: o navegador troca ou apaga, e "/\t/site" vira "//site".
  if (/[\u0000-\u001F\u007F\\]/.test(valor)) return padrao
  if (!valor.startsWith('/') || valor.startsWith('//')) return padrao
  try {
    const u = new URL(valor, ORIGEM_FALSA)
    if (u.origin !== ORIGEM_FALSA) return padrao
    // Confere o resultado já normalizado: "/.//site" vira "//site", que o navegador trata como outro site.
    const caminho = u.pathname + u.search + u.hash
    if (!caminho.startsWith('/') || caminho.startsWith('//')) return padrao
    return caminho
  } catch {
    return padrao
  }
}

/** Link para a ficha de um gasto que sabe voltar para a tela de onde veio. */
export function linkGasto(gastoId: string, de: string): string {
  return `/gastos/${gastoId}?de=${encodeURIComponent(de)}`
}
