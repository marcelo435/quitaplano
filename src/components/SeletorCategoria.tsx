import Link from 'next/link'
import type { OpcaoTipo } from './SeletorTipo'

/** Categoria do tipo escolhido. Some quando não há tipo; avisa onde criar quando o tipo não tem categorias. */
export default function SeletorCategoria({ name, tipo, valorInicial }: { name: string; tipo: OpcaoTipo | undefined; valorInicial?: string | null }) {
  if (!tipo) return <input type="hidden" name={name} value="" />
  if (tipo.categorias.length === 0) {
    return (
      <p className="text-sm text-suave">
        <input type="hidden" name={name} value="" />
        {tipo.nome} não tem categorias.{' '}
        <Link href={`/tipos/${tipo.id}`} className="font-semibold text-marca hover:underline">Criar categorias</Link>
      </p>
    )
  }
  const inicial = tipo.categorias.some((c) => c.id === valorInicial) ? valorInicial! : ''
  return (
    <div>
      <label htmlFor={name} className="rotulo">Categoria (opcional)</label>
      {/* key: ao trocar de tipo, a lista recomeça em "Sem categoria". */}
      <select key={tipo.id} id={name} name={name} defaultValue={inicial} className="campo">
        <option value="">Sem categoria</option>
        {tipo.categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
      </select>
    </div>
  )
}
