'use client'

import { useFormAcao } from '@/lib/useFormAcao'
import { entrar, type EstadoLogin } from './actions'

const inicial: EstadoLogin = { erro: null }

export default function FormLogin() {
  const [estado, acao, enviando] = useFormAcao(entrar, inicial)
  return (
    <form onSubmit={acao} className="space-y-4">
      <div>
        <label htmlFor="email" className="rotulo">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="campo" />
      </div>
      <div>
        <label htmlFor="senha" className="rotulo">Senha</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" required className="campo" />
      </div>
      {estado.erro && <p className="erro" role="alert">{estado.erro}</p>}
      <button type="submit" className="botao w-full" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  )
}
