'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { enviarFoto, type PastaFoto } from '@/lib/imagem'

type Props = {
  name: string
  pasta: PastaFoto
  pathInicial?: string | null
  urlInicial?: string | null
  rotulo?: string
  redonda?: boolean
  onEnviandoChange?: (enviando: boolean) => void
}

export default function CampoFoto({ name, pasta, pathInicial = null, urlInicial = null, rotulo = 'Foto', redonda, onEnviandoChange }: Props) {
  const [path, setPath] = useState<string | null>(pathInicial)
  const [preview, setPreview] = useState<string | null>(urlInicial)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => { onEnviandoChange?.(enviando) }, [enviando, onEnviandoChange])

  async function aoEscolher(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    setErro(null)
    setEnviando(true)
    setPreview(URL.createObjectURL(arquivo))
    try {
      setPath(await enviarFoto(createClient(), arquivo, pasta))
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível enviar a foto.')
      setPath(pathInicial)
      setPreview(urlInicial)
    } finally {
      setEnviando(false)
      if (input.current) input.current.value = ''
    }
  }

  const forma = redonda ? 'rounded-full' : 'rounded-xl'

  return (
    <div>
      <span className="rotulo">{rotulo}</span>
      <input type="hidden" name={name} value={path ?? ''} />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={`relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-dashed border-stone-300 bg-stone-50 text-2xl text-stone-400 ${forma}`}
          aria-label="Escolher foto"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            '📷'
          )}
        </button>
        <div className="flex flex-col items-start gap-1 text-sm">
          <button type="button" className="font-medium text-marca" onClick={() => input.current?.click()} disabled={enviando}>
            {preview ? 'Trocar foto' : 'Adicionar foto'}
          </button>
          {preview && !enviando && (
            <button type="button" className="text-stone-500" onClick={() => { setPath(null); setPreview(null) }}>
              Remover foto
            </button>
          )}
          {enviando && <span className="text-stone-500">Enviando foto…</span>}
        </div>
      </div>
      {erro && <p className="erro mt-2">{erro}</p>}
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={aoEscolher} data-campo-foto />
      {enviando && <input type="hidden" name="__enviando_foto" value="1" />}
    </div>
  )
}
