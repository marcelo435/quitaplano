import Foto from './Foto'

export type OpcaoTipo = { id: string; nome: string; fotoUrl: string | null }

export default function SeletorTipo({ name, tipos, valorInicial }: { name: string; tipos: OpcaoTipo[]; valorInicial?: string | null }) {
  return (
    <fieldset>
      <legend className="rotulo">Tipo</legend>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {tipos.map((t, i) => (
          <label key={t.id} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={t.id}
              defaultChecked={valorInicial ? valorInicial === t.id : false}
              required={i === 0}
              className="peer sr-only"
            />
            <span className="flex flex-col items-center gap-1 rounded-xl border border-stone-200 bg-white p-2 text-center text-xs peer-checked:border-marca peer-checked:bg-teal-50 peer-checked:font-semibold peer-focus-visible:ring-2 peer-focus-visible:ring-marca/40">
              <Foto url={t.fotoUrl} tamanho={44} />
              <span className="line-clamp-2">{t.nome}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
