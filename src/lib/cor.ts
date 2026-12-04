/** Cor de destaque do app: cada pessoa escolhe a sua (fica no perfil de login) e ela pinta botões, números e barras. */

export const CORES_SECUNDARIAS = [
  { nome: 'Gelo', valor: '#c9d4e2' },
  { nome: 'Azul', valor: '#5b9dff' },
  { nome: 'Turquesa', valor: '#2cc5b4' },
  { nome: 'Lima', valor: '#a6e04f' },
  { nome: 'Violeta', valor: '#a98bff' },
  { nome: 'Rosa', valor: '#ff7eb6' },
  { nome: 'Laranja', valor: '#ff9a4d' },
  { nome: 'Dourado', valor: '#e8b84a' },
] as const

export const COR_PADRAO = CORES_SECUNDARIAS[0].valor

/** Luminância mínima para a cor ser legível como texto no fundo escuro e com texto escuro por cima (contraste ≥ 4,5). */
const LUMINANCIA_MINIMA = 0.3

export function normalizarCor(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim())
  if (!m) return null
  const h = m[1].toLowerCase()
  return '#' + (h.length === 3 ? [...h].map((c) => c + c).join('') : h)
}

function canais(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

/** Luminância relativa (WCAG) de uma cor #rrggbb. */
export function luminancia(hex: string): number {
  const [r, g, b] = canais(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Devolve a cor pronta para usar: válida e clara o bastante (mistura com branco até ficar legível). */
export function corLegivel(v: unknown): string {
  const cor = normalizarCor(v)
  if (!cor) return COR_PADRAO
  let atual = cor
  const base = canais(cor)
  for (let t = 0.05; luminancia(atual) < LUMINANCIA_MINIMA && t <= 1; t += 0.05) {
    atual = '#' + base.map((c) => Math.round(c + (255 - c) * t).toString(16).padStart(2, '0')).join('')
  }
  return atual
}
