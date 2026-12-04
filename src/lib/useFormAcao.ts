'use client'

import { startTransition, useActionState } from 'react'

/**
 * Igual a useActionState, mas envia via onSubmit (não via <form action>),
 * para o React não limpar os campos do formulário quando a ação devolve erro.
 */
export function useFormAcao<E>(acao: (estado: Awaited<E>, fd: FormData) => E | Promise<E>, inicial: Awaited<E>) {
  const [estado, despachar, pendente] = useActionState(acao, inicial)
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(() => despachar(fd))
  }
  return [estado, onSubmit, pendente] as const
}
