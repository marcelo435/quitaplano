'use client'

import { useEffect, useRef, useState } from 'react'
import { formatBRL } from '@/lib/dinheiro'

const DURACAO = 750

/**
 * Valor em reais que "rola" até o número certo: do zero na primeira vez,
 * e do valor anterior quando muda (ex.: ao trocar de mês).
 */
export default function NumeroAnimado({ centavos, className }: { centavos: number; className?: string }) {
  const [mostrado, setMostrado] = useState(0)
  const anterior = useRef(0)

  useEffect(() => {
    const de = anterior.current
    anterior.current = centavos
    if (de === centavos || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMostrado(centavos)
      return
    }
    let quadro = 0
    const inicio = performance.now()
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / DURACAO)
      const suave = 1 - (1 - t) ** 3
      setMostrado(Math.round(de + (centavos - de) * suave))
      if (t < 1) quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [centavos])

  return (
    <span className={className}>
      {/* Leitores de tela recebem o valor final, sem os números intermediários. */}
      <span aria-hidden>{formatBRL(mostrado)}</span>
      <span className="sr-only">{formatBRL(centavos)}</span>
    </span>
  )
}
