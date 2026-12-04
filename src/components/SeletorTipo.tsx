import Foto from './Foto'

export type OpcaoTipo = { id: string; nome: string; fotoUrl: string | null; categorias: { id: string; nome: string }[] }

type Props = {
  name: string
  tipos: OpcaoTipo[]
  valorInicial?: string | null
  onChange?: (tipoId: string) => void
  /** Sem tipo é permitido: mostra a opção "Nenhum" (valor vazio). */
  opcional?: boolean
}

const estiloOpcao =
  'flex h-full flex-col items-center gap-1 rounded-xl border border-linha bg-painel p-2 text-center text-xs transition active:scale-95 peer-checked:border-sec peer-checked:bg-sec/10 peer-checked:font-semibold peer-checked:text-sec peer-checked:[animation:qp-pulo_.3s_ease-out] peer-focus-visible:ring-2 peer-focus-visible:ring-sec/40'

export default function SeletorTipo({ name, tipos, valorInicial, onChange, opcional }: Props) {
  return (
    <fieldset>
      <legend className="rotulo">Tipo{opcional && ' (opcional)'}</legend>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {opcional && (
          <label className="cursor-pointer">
            <input type="radio" name={name} value="" defaultChecked={!valorInicial} onChange={() => onChange?.('')} className="peer sr-only" />
            <span className={estiloOpcao}>
              <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-xl bg-painel-alto text-suave">–</span>
              <span>Nenhum</span>
            </span>
          </label>
        )}
        {tipos.map((t, i) => (
          <label key={t.id} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={t.id}
              defaultChecked={valorInicial ? valorInicial === t.id : false}
              required={!opcional && i === 0}
              onChange={() => onChange?.(t.id)}
              className="peer sr-only"
            />
            <span className={estiloOpcao}>
              <Foto url={t.fotoUrl} tamanho={44} nome={t.nome} />
              <span className="line-clamp-2">{t.nome}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
