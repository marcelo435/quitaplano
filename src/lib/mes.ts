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

/** true só para 'YYYY-MM-DD' de um dia que existe (recusa 30/02, que o Date.parse aceitaria). */
export function dataValida(iso: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return false
  const mes = Number(m[2])
  const dia = Number(m[3])
  if (mes < 1 || mes > 12 || dia < 1) return false
  return dia <= ultimoDiaDoMes(`${m[1]}-${m[2]}`)
}

export function nomeMes(mes: Mes): string {
  const [ano, m] = partes(mes)
  return `${NOMES_MESES[m - 1]} de ${ano}`
}

/** '2026-12-04' → '4 de dezembro de 2026'. */
export function dataPorExtenso(iso: string): string {
  return `${Number(iso.slice(8, 10))} de ${nomeMes(mesDeData(iso))}`
}

/** 'dez/26': para rótulos de gráfico. */
export function mesCurto(mes: Mes): string {
  const [ano, m] = partes(mes)
  return `${NOMES_MESES[m - 1].slice(0, 3)}/${String(ano).slice(2)}`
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
