/* eslint-disable @next/next/no-img-element */
import Icone, { type NomeIcone } from './Icone'

// Fundos para quem não tem foto: o mesmo nome sempre recebe o mesmo tom.
const TONS = [
  ['#2b3550', '#9db6ff'],
  ['#21403d', '#7fdccd'],
  ['#3d2a44', '#e0a6f0'],
  ['#433324', '#f0c08a'],
  ['#2a3d26', '#a9df8e'],
  ['#45282d', '#ffa3ad'],
] as const

function tom(nome: string) {
  let h = 0
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TONS[h % TONS.length]
}

type Props = {
  url?: string | null
  alt?: string
  tamanho?: number
  redonda?: boolean
  /** Sem foto: mostra a inicial do nome num fundo próprio. */
  nome?: string
  /** Sem foto e sem nome: mostra este ícone. */
  icone?: NomeIcone
}

export default function Foto({ url, alt = '', tamanho = 48, redonda, nome, icone = 'etiqueta' }: Props) {
  const forma = redonda ? 'rounded-full' : 'rounded-xl'
  const estilo = { width: tamanho, height: tamanho }
  if (url) return <img src={url} alt={alt} style={estilo} className={`shrink-0 object-cover ${forma}`} />

  if (nome?.trim()) {
    const [fundo, letra] = tom(nome.trim().toLowerCase())
    return (
      <span
        aria-hidden
        style={{ ...estilo, background: fundo, color: letra, fontSize: Math.round(tamanho * 0.42) }}
        className={`font-display flex shrink-0 items-center justify-center font-bold uppercase ${forma}`}
      >
        {nome.trim()[0]}
      </span>
    )
  }
  return (
    <span aria-hidden style={estilo} className={`flex shrink-0 items-center justify-center bg-painel-alto text-suave ${forma}`}>
      <Icone nome={icone} className="h-[55%] w-[55%]" />
    </span>
  )
}
