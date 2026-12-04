const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const DESENHOS = {
  inicio: <path {...P} d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z" />,
  cartao: (
    <g {...P}>
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M3 10.5h18M7 15h4" />
    </g>
  ),
  dinheiro: (
    <g {...P}>
      <rect x="2.5" y="6.5" width="19" height="11" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 9.5v5M18 9.5v5" />
    </g>
  ),
  grafico: <path {...P} d="M5 20V11M12 20V5M19 20v-6" />,
  etiqueta: (
    <g {...P}>
      <path d="M3.5 12.5V5a1.5 1.5 0 0 1 1.5-1.5h7.5l8 8-9 9z" />
      <circle cx="8.5" cy="8.5" r="1.5" />
    </g>
  ),
  presente: (
    <g {...P}>
      <rect x="3.5" y="9" width="17" height="11" rx="1.5" />
      <path d="M2.5 9h19v-.5a1.5 1.5 0 0 0-1.5-1.5H4a1.5 1.5 0 0 0-1.5 1.5zM12 7v13M12 7c-1.5-3.5-5.5-3.5-5.5-1S10 7 12 7zM12 7c1.5-3.5 5.5-3.5 5.5-1S14 7 12 7z" />
    </g>
  ),
  renda: (
    <g {...P}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.9 2.5 2.1-1.1 1.9-2.5 1.9c-1.2 0-2.1-.5-2.6-1.3M12 6.5V8M12 16v1.5" />
    </g>
  ),
  foto: (
    <g {...P}>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
      <circle cx="12" cy="12.5" r="3.5" />
    </g>
  ),
  mais: <path {...P} d="M12 5v14M5 12h14" />,
  menu: <path {...P} d="M5 7h14M5 12h14M5 17h14" />,
  voltar: <path {...P} d="M15 5l-7 7 7 7" />,
  avancar: <path {...P} d="M9 5l7 7-7 7" />,
  sair: <path {...P} d="M14 4h4a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 18 20h-4M10 16l-4-4 4-4M6 12h10" />,
  paleta: (
    <g {...P}>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.1-1.6-1.1-2.8 0-1 .8-1.7 1.8-1.7h2.2a3.8 3.8 0 0 0 3.8-3.8C20.5 6.8 16.7 3.5 12 3.5z" />
      <circle cx="7.8" cy="11" r="1" />
      <circle cx="10.5" cy="7.5" r="1" />
      <circle cx="15" cy="7.8" r="1" />
    </g>
  ),
  editar: <path {...P} d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16zM13.5 6.5l4 4" />,
  check: <path {...P} strokeWidth={2.4} d="M5 12.5l4.5 4.5L19 7.5" />,
} as const

export type NomeIcone = keyof typeof DESENHOS

export default function Icone({ nome, className = 'h-5 w-5' }: { nome: NomeIcone; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      {DESENHOS[nome]}
    </svg>
  )
}
