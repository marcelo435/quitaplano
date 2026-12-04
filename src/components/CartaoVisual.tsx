/* eslint-disable @next/next/no-img-element */

// Tons escuros para cartões sem foto; o mesmo nome sempre recebe o mesmo tom.
const TONS = ['#3b2f6b', '#1f4b5e', '#5a2d4a', '#2d4a3a', '#4a3a22', '#23395f']

function tomDoNome(nome: string) {
  let h = 0
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TONS[h % TONS.length]
}

type Props = {
  nome: string
  descricao?: string | null
  fotoUrl?: string | null
  diaFechamento: number
  diaVencimento: number
  grande?: boolean
}

/** Cartão no formato de um cartão de crédito (proporção 85,6 × 54 mm). A foto, se houver, é a frente do cartão. */
export default function CartaoVisual({ nome, descricao, fotoUrl, diaFechamento, diaVencimento, grande }: Props) {
  return (
    <div
      className="relative isolate aspect-[1.586] w-full overflow-hidden rounded-2xl ring-1 ring-white/10"
      style={{ background: tomDoNome(nome) }}
    >
      {fotoUrl && <img src={fotoUrl} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
      <div className="flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between gap-3">
          <span aria-hidden className="h-7 w-9 rounded-md bg-gradient-to-br from-marca-clara to-marca/70 ring-1 ring-black/20" />
        </div>
        <div className="min-w-0 text-white">
          <p className={`font-display truncate font-bold drop-shadow ${grande ? 'text-2xl' : 'text-lg'}`}>{nome}</p>
          {descricao && <p className="truncate text-sm text-white/80">{descricao}</p>}
          <div className="mt-2 flex gap-4 text-xs text-white/85">
            <span>Fecha dia <strong className="text-white">{diaFechamento}</strong></span>
            <span>Vence dia <strong className="text-white">{diaVencimento}</strong></span>
          </div>
        </div>
      </div>
    </div>
  )
}
