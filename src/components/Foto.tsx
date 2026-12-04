/* eslint-disable @next/next/no-img-element */
export default function Foto({ url, alt = '', tamanho = 48, redonda, vazio = '🏷️' }: {
  url?: string | null; alt?: string; tamanho?: number; redonda?: boolean; vazio?: string
}) {
  const forma = redonda ? 'rounded-full' : 'rounded-xl'
  const estilo = { width: tamanho, height: tamanho }
  return url ? (
    <img src={url} alt={alt} style={estilo} className={`shrink-0 object-cover ${forma}`} />
  ) : (
    <span style={estilo} className={`flex shrink-0 items-center justify-center bg-painel-alto text-xl ${forma}`} aria-hidden>
      {vazio}
    </span>
  )
}
