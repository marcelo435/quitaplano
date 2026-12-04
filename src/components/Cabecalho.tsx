import Link from 'next/link'

export default function Cabecalho({ titulo, voltar, acao }: { titulo: string; voltar?: string; acao?: React.ReactNode }) {
  return (
    <header className="mb-5 flex items-center gap-3">
      {voltar && (
        <Link href={voltar} className="-ml-2 rounded-full px-2 py-1 text-xl text-stone-500 hover:bg-stone-200" aria-label="Voltar">
          ←
        </Link>
      )}
      <h1 className="flex-1 text-2xl font-semibold tracking-tight">{titulo}</h1>
      {acao}
    </header>
  )
}
