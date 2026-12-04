// Gera os ícones PNG do app a partir de scripts/icone.svg (node scripts/gerar-icones.mjs)
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'

const svg = await readFile(new URL('./icone.svg', import.meta.url))
const saidas = [
  ['public/icons/icon-192.png', 192],
  ['public/icons/icon-512.png', 512],
  ['public/icons/apple-touch-icon.png', 180],
  ['src/app/icon.png', 64],
  ['src/app/favicon.ico', 48], // PNG dentro de .ico: aceito pelos navegadores atuais
]
for (const [arquivo, tamanho] of saidas) {
  await sharp(svg, { density: 300 }).resize(tamanho, tamanho).png().toFile(arquivo)
  console.log('gerado', arquivo)
}
