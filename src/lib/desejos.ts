/** Quanto falta para comprar e quanto do preço já foi guardado (0 a 100, arredondado para baixo). */
export function progressoDesejo(precoCentavos: number, guardadoCentavos: number) {
  const guardado = Math.min(Math.max(guardadoCentavos, 0), precoCentavos)
  return {
    faltaCentavos: precoCentavos - guardado,
    pct: precoCentavos > 0 ? Math.floor((guardado / precoCentavos) * 100) : 0,
  }
}

type DesejoValores = { preco_centavos: number; guardado_centavos: number; comprado_em: string | null }

/** Totais dos desejos ainda não comprados. O guardado de cada item conta no máximo até o preço dele. */
export function resumoDesejos(desejos: DesejoValores[]) {
  const abertos = desejos.filter((d) => !d.comprado_em)
  const precoCentavos = abertos.reduce((s, d) => s + d.preco_centavos, 0)
  const faltaCentavos = abertos.reduce((s, d) => s + progressoDesejo(d.preco_centavos, d.guardado_centavos).faltaCentavos, 0)
  return { quantidade: abertos.length, precoCentavos, guardadoCentavos: precoCentavos - faltaCentavos, faltaCentavos }
}
