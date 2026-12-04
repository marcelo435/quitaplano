import Link from 'next/link'
import Icone from './Icone'

export default function Cabecalho({ titulo, voltar, acao }: { titulo: string; voltar?: string; acao?: React.ReactNode }) {
  return (
    <header className="mb-6 flex items-center gap-3">
      {voltar && (
        <Link
          href={voltar}
          className="-ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-painel text-suave transition hover:bg-painel-alto hover:text-texto active:scale-90"
          aria-label="Voltar"
        >
          <Icone nome="voltar" />
        </Link>
      )}
      <h1 className="font-display flex-1 text-2xl font-extrabold">{titulo}</h1>
      {acao}
    </header>
  )
}
