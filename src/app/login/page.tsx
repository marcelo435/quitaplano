import FormLogin from './FormLogin'

export default function PaginaLogin() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-3xl font-semibold tracking-tight text-marca">QuitaPlano</h1>
        <p className="mb-8 text-stone-600">Seu controle de gastos.</p>
        <div className="cartao">
          <FormLogin />
        </div>
      </div>
    </main>
  )
}
