import { afterEach, describe, expect, test, vi } from 'vitest'
import { comprimirImagem, dimensoesReduzidas, fotoParaDescartar } from '@/lib/imagem'

test('dimensoesReduzidas limita o maior lado a 1280', () => {
  expect(dimensoesReduzidas(4000, 3000)).toEqual({ largura: 1280, altura: 960 })
  expect(dimensoesReduzidas(3000, 4000)).toEqual({ largura: 960, altura: 1280 })
  expect(dimensoesReduzidas(800, 600)).toEqual({ largura: 800, altura: 600 })
  expect(dimensoesReduzidas(1281, 1)).toEqual({ largura: 1280, altura: 1 })
})

describe('comprimirImagem quando o navegador não consegue ler a foto', () => {
  afterEach(() => vi.unstubAllGlobals())
  const falhaAoLer = () =>
    vi.stubGlobal('createImageBitmap', () => Promise.reject(new DOMException('The source image could not be decoded.', 'InvalidStateError')))

  test('HEIC pede JPG ou PNG, em português', async () => {
    falhaAoLer()
    const heic = new File([new Uint8Array([1])], 'IMG_0001.HEIC', { type: 'image/heic' })
    await expect(comprimirImagem(heic)).rejects.toThrow(
      'Fotos HEIC (do iPhone) não podem ser abertas neste navegador. Escolha uma foto JPG ou PNG.',
    )
  })

  test('HEIC sem tipo informado é reconhecido pela extensão', async () => {
    falhaAoLer()
    const heic = new File([new Uint8Array([1])], 'foto.heif', { type: '' })
    await expect(comprimirImagem(heic)).rejects.toThrow(/HEIC/)
  })

  test('outros formatos recebem mensagem genérica em português', async () => {
    falhaAoLer()
    const outro = new File([new Uint8Array([1])], 'foto.webp', { type: 'image/webp' })
    await expect(comprimirImagem(outro)).rejects.toThrow('Não foi possível abrir esta foto. Escolha uma foto JPG ou PNG.')
  })
})

describe('fotoParaDescartar', () => {
  test('foto enviada nesta edição e depois trocada ou removida é descartada', () => {
    expect(fotoParaDescartar('u/gastos/nova.jpg', 'u/gastos/salva.jpg')).toBe('u/gastos/nova.jpg')
    expect(fotoParaDescartar('u/gastos/nova.jpg', null)).toBe('u/gastos/nova.jpg')
  })
  test('foto já salva no registro fica (o servidor apaga ao salvar)', () => {
    expect(fotoParaDescartar('u/gastos/salva.jpg', 'u/gastos/salva.jpg')).toBeNull()
  })
  test('sem foto, nada a descartar', () => {
    expect(fotoParaDescartar(null, 'u/gastos/salva.jpg')).toBeNull()
  })
})
