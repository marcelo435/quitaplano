'use client'

import { useRef, useState, useTransition } from 'react'
import { useFormAcao } from '@/lib/useFormAcao'
import { estadoInicial } from '@/lib/form'
import { criarCategoria, excluirCategoria } from './actions'

type Categoria = { id: string; nome: string; usos: number }

export default function CategoriasDoTipo({ tipoId, categorias }: { tipoId: string; categorias: Categoria[] }) {
  const form = useRef<HTMLFormElement>(null)
  const [estado, acao, enviando] = useFormAcao(async (e: typeof estadoInicial, fd: FormData) => {
    const r = await criarCategoria(tipoId, e, fd)
    if (!r.erro) form.current?.reset()
    return r
  }, estadoInicial)
  const [erroExcluir, setErroExcluir] = useState<string | null>(null)
  const [excluindo, iniciar] = useTransition()

  return (
    <section className="cartao space-y-4" aria-labelledby="titulo-categorias">
      <div>
        <h2 id="titulo-categorias" className="titulo-secao mb-1">Categorias</h2>
        <p className="text-sm text-suave">Separe os gastos deste tipo em partes menores. Ex.: em Casa, “Móveis” e “Limpeza”.</p>
      </div>

      {categorias.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {categorias.map((c) => (
            <li key={c.id} className="flex items-center gap-1 rounded-full bg-painel-alto py-1 pl-3 pr-1 text-sm ring-1 ring-linha">
              <span>{c.nome}</span>
              <button
                type="button"
                disabled={excluindo}
                aria-label={`Excluir a categoria ${c.nome}`}
                className="flex h-7 w-7 items-center justify-center rounded-full text-suave hover:bg-alerta/15 hover:text-alerta"
                onClick={() => {
                  const aviso = c.usos > 0
                    ? `Excluir “${c.nome}”? ${c.usos} ${c.usos === 1 ? 'gasto fica' : 'gastos ficam'} sem categoria.`
                    : `Excluir “${c.nome}”?`
                  if (!confirm(aviso)) return
                  setErroExcluir(null)
                  iniciar(async () => {
                    const r = await excluirCategoria(c.id)
                    if (r.erro) setErroExcluir(r.erro)
                  })
                }}
              >
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </li>
          ))}
        </ul>
      )}
      {erroExcluir && <p className="erro">{erroExcluir}</p>}

      <form ref={form} onSubmit={acao} className="flex gap-2">
        <label htmlFor="nova-categoria" className="sr-only">Nova categoria</label>
        <input id="nova-categoria" name="nome" placeholder="Nova categoria" className="campo" maxLength={40} />
        <button className="botao-sec shrink-0" disabled={enviando}>{enviando ? 'Criando…' : 'Adicionar'}</button>
      </form>
      {estado.erro && <p className="erro">{estado.erro}</p>}
    </section>
  )
}
