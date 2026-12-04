'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Icone from './Icone'
import { enviarFoto, fotoParaDescartar, removerFoto, type PastaFoto } from '@/lib/imagem'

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
    const pathAnterior = path
    const previewAnterior = preview
    setErro(null)
    setEnviando(true)
    setPreview(URL.createObjectURL(arquivo))
    try {
      const supabase = createClient()
      setPath(await enviarFoto(supabase, arquivo, pasta))
      void descartar(pathAnterior)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível enviar a foto.')
      setPreview(previewAnterior)
    } finally {
      setEnviando(false)
      if (input.current) input.current.value = ''
    }
  }

  /** Apaga do Storage a foto enviada nesta edição que deixou de ser usada. */
  async function descartar(anterior: string | null) {
    const path = fotoParaDescartar(anterior, pathInicial)
    if (path) await removerFoto(createClient(), path).catch(() => {})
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
          className={`relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-dashed border-linha bg-painel-alto text-apagado transition active:scale-95 ${forma}`}
          aria-label="Escolher foto"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <Icone nome="foto" className="h-7 w-7" />
          )}
        </button>
        <div className="flex flex-col items-start gap-1 text-sm">
          <button type="button" className="font-semibold text-sec" onClick={() => input.current?.click()} disabled={enviando}>
            {preview ? 'Trocar foto' : 'Adicionar foto'}
          </button>
          {preview && !enviando && (
            <button type="button" className="text-suave" onClick={() => { void descartar(path); setPath(null); setPreview(null) }}>
              Remover foto
            </button>
          )}
          {enviando && <span className="text-suave">Enviando foto…</span>}
        </div>
      </div>
      {erro && <p className="erro mt-2">{erro}</p>}
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={aoEscolher} data-campo-foto />
      {enviando && <input type="hidden" name="__enviando_foto" value="1" />}
    </div>
  )
}
