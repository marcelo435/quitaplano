const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatBRL(centavos: number): string {
  return formatador.format(centavos / 100)
}

/** Converte texto digitado em pt-BR para centavos. Retorna null se inválido ou ≤ 0. */
export function parseValorBRL(texto: string): number | null {
  const s = texto.replace(/R\$/gi, '').replace(/\s/g, '')
  let inteiro: string
  let decimal = ''

  if (s.includes(',')) {
    const m = /^(\d{1,3}(?:\.\d{3})*|\d+),(\d{1,2})$/.exec(s)
    if (!m) return null
    inteiro = m[1].replace(/\./g, '')
    decimal = m[2]
  } else if (/^\d+\.\d{1,2}$/.test(s)) {
    ;[inteiro, decimal] = s.split('.')
  } else if (/^(\d{1,3}(?:\.\d{3})+|\d+)$/.test(s)) {
    inteiro = s.replace(/\./g, '')
  } else {
    return null
  }

  const centavos = Number(inteiro) * 100 + Number(decimal.padEnd(2, '0'))
  return Number.isSafeInteger(centavos) && centavos > 0 ? centavos : null
}

/** Como parseValorBRL, mas aceita zero (e vazio = 0). Para devolução e renda. */
export function parseValorOuZeroBRL(texto: string): number | null {
  const s = texto.replace(/R\$/gi, '').replace(/\s/g, '')
  if (s === '' || /^0+([,.]0{1,2})?$/.test(s)) return 0
  return parseValorBRL(s)
}
