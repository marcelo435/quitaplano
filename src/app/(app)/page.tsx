import { sair } from '@/app/login/actions'

export default function Inicio() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Início</h1>
      <form action={sair} className="md:hidden">
        <button className="botao-sec">Sair</button>
      </form>
    </div>
  )
}
