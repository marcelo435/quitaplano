import Link from 'next/link'

export default function Cabecalho({ titulo, voltar, acao }: { titulo: string; voltar?: string; acao?: React.ReactNode }) {
  return (
    <header className="mb-5 flex items-center gap-3">
      {voltar && (
        <Link href={voltar} className="-ml-2 rounded-full px-2 py-1 text-xl text-suave hover:bg-painel-alto" aria-label="Voltar">
          ←
        </Link>
      )}
      <h1 className="font-display flex-1 text-2xl font-bold tracking-tight">{titulo}</h1>
      {acao}
    </header>
  )
}
