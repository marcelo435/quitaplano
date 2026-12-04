import FormLogin from './FormLogin'

export default function PaginaLogin() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <svg aria-hidden viewBox="0 0 512 512" className="mb-6 h-14 w-14">
          <rect width="512" height="512" rx="120" fill="#e8b84a" />
          <circle cx="256" cy="256" r="150" fill="none" stroke="#141830" strokeWidth="36" />
          <path d="M188 262 l46 46 l92 -104" fill="none" stroke="#141830" strokeWidth="40" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h1 className="font-display text-3xl font-bold tracking-tight text-texto">QuitaPlano</h1>
        <p className="mb-8 mt-2 text-suave">Cada parcela no mês certo.</p>
        <div className="cartao p-5">
          <FormLogin />
        </div>
      </div>
    </main>
  )
}
