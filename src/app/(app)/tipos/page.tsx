import Link from 'next/link'
import Cabecalho from '@/components/Cabecalho'
import Icone from '@/components/Icone'
import Foto from '@/components/Foto'
import { exigirUsuario } from '@/lib/supabase/server'
import { urlsAssinadas } from '@/lib/dados'

export default async function PaginaTipos() {
  const { supabase } = await exigirUsuario()
  const { data: tipos } = await supabase.from('tipos').select('id, nome, foto_path').order('nome')
  const urls = await urlsAssinadas(supabase, (tipos ?? []).map((t) => t.foto_path))

  return (
    <>
      <Cabecalho titulo="Tipos" acao={<Link href="/tipos/novo" className="botao"><Icone nome="mais" /> Novo</Link>} />
      {!tipos?.length ? (
        <div className="cartao text-center text-suave">
          <p>Nenhum tipo ainda.</p>
          <p className="text-sm">Crie tipos como “Mercado” ou “Gasolina” para organizar seus gastos.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {tipos.map((t) => (
            <li key={t.id}>
              <Link href={`/tipos/${t.id}`} className="cartao flex flex-col items-center gap-2 p-3 text-center transition hover:bg-painel-alto active:scale-[0.97]">
                <Foto url={t.foto_path ? urls.get(t.foto_path) : null} tamanho={64} nome={t.nome} />
                <span className="line-clamp-2 text-sm font-medium">{t.nome}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
