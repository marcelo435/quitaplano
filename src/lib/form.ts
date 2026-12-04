export type EstadoForm = { erro: string | null }
export const estadoInicial: EstadoForm = { erro: null }

export function texto(fd: FormData, chave: string): string {
  return String(fd.get(chave) ?? '').trim()
}

export function enviandoFoto(fd: FormData): boolean {
  return fd.get('__enviando_foto') === '1'
}

export const MSG_AGUARDE_FOTO = 'Aguarde o envio da foto.'
