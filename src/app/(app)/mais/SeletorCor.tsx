'use client'

import { useRef, useState, useTransition } from 'react'
import Icone from '@/components/Icone'
import { CORES_SECUNDARIAS, corLegivel } from '@/lib/cor'
import { salvarCor } from './actions'

/** Escolha da cor secundária: muda na hora na tela toda e salva no perfil. */
export default function SeletorCor({ atual }: { atual: string }) {
  const [cor, setCor] = useState(atual)
  const [estado, setEstado] = useState<'parado' | 'salvo' | string>('parado')
  const [salvando, iniciar] = useTransition()
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pronta = CORES_SECUNDARIAS.some((c) => c.valor === cor)

  function aplicar(nova: string, atraso = 0) {
    const legivel = corLegivel(nova)
    setCor(legivel)
    document.getElementById('app')?.style.setProperty('--sec', legivel)
    clearTimeout(espera.current)
    espera.current = setTimeout(() => iniciar(async () => {
      const r = await salvarCor(legivel)
      setEstado(r.erro ?? 'salvo')
    }), atraso)
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-8" role="radiogroup" aria-label="Cor secundária">
        {CORES_SECUNDARIAS.map((c) => {
          const escolhida = c.valor === cor
          return (
            <button
              key={c.valor}
              type="button"
              role="radio"
              aria-checked={escolhida}
              onClick={() => aplicar(c.valor)}
              className="flex flex-col items-center gap-1.5 text-xs text-suave"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full text-sobre-sec transition active:scale-90 ${escolhida ? 'anima-pulo ring-2 ring-texto ring-offset-2 ring-offset-painel' : ''}`}
                style={{ background: c.valor }}
              >
                {escolhida && <Icone nome="check" />}
              </span>
              <span className={escolhida ? 'font-semibold text-texto' : ''}>{c.nome}</span>
            </button>
          )
        })}
      </div>

      <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl bg-fundo p-3">
        <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-linha" style={{ background: cor }}>
          <input
            type="color"
            value={cor}
            onChange={(e) => aplicar(e.target.value, 600)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Escolher outra cor"
          />
        </span>
        <span className="flex-1 text-sm">
          <span className="block font-semibold">{pronta ? 'Outra cor' : 'Sua cor'}</span>
          <span className="text-suave">{pronta ? 'Toque para escolher qualquer cor' : cor.toUpperCase()}</span>
        </span>
      </label>
      <p className="mt-2 text-xs text-suave">Cores muito escuras são clareadas um pouco para continuar fáceis de ler.</p>

      <p role="status" className="mt-3 min-h-5 text-sm">
        {salvando ? <span className="text-suave">Salvando…</span>
          : estado === 'salvo' ? <span className="text-folga">Cor salva.</span>
          : estado !== 'parado' ? <span className="text-alerta">{estado}</span> : null}
      </p>
    </div>
  )
}
