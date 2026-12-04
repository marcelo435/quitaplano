/** Mês no formato 'YYYY-MM'. */
export type Mes = string

export const NOMES_MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

function partes(mes: Mes): [number, number] {
  const m = /^(\d{4})-(\d{2})$/.exec(mes)
  if (!m) throw new Error(`Mês inválido: ${mes}`)
  return [Number(m[1]), Number(m[2])]
}

function montar(ano: number, mes: number): Mes {
  return `${ano}-${String(mes).padStart(2, '0')}`
}

export function mesDeData(dataISO: string): Mes {
  return dataISO.slice(0, 7)
}

export function addMeses(mes: Mes, n: number): Mes {
  const [ano, m] = partes(mes)
  const total = ano * 12 + (m - 1) + n
  return montar(Math.floor(total / 12), (total % 12) + 1)
}

export function mesParaData(mes: Mes): string {
  partes(mes)
  return `${mes}-01`
}

export function ultimoDiaDoMes(mes: Mes): number {
  const [ano, m] = partes(mes)
  return new Date(Date.UTC(ano, m, 0)).getUTCDate()
}

export function nomeMes(mes: Mes): string {
  const [ano, m] = partes(mes)
  return `${NOMES_MESES[m - 1]} de ${ano}`
}

/** Data de hoje (YYYY-MM-DD) no fuso de São Paulo. */
export function hojeISO(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())
}

export function mesAtual(): Mes {
  return mesDeData(hojeISO())
}

/** Anos para o seletor de mês: de 5 antes a 2 depois do mês atual, mais o ano escolhido se estiver fora. */
export function opcoesAno(escolhido: Mes, atual: Mes): number[] {
  const [anoAtual] = partes(atual)
  const anos = new Set<number>([partes(escolhido)[0]])
  for (let a = anoAtual - 5; a <= anoAtual + 2; a++) anos.add(a)
  return [...anos].sort((a, b) => a - b)
}
