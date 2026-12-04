import Link from 'next/link'
import Cabecalho from '@/components/Cabecalho'
import Foto from '@/components/Foto'
import { exigirUsuario } from '@/lib/supabase/server'
import { urlsAssinadas } from '@/lib/dados'

export default async function PaginaCartoes() {
  const { supabase } = await exigirUsuario()
  const { data: cartoes } = await supabase.from('cartoes').select('id, nome, descricao, foto_path, dia_fechamento, dia_vencimento').order('nome')
  const urls = await urlsAssinadas(supabase, (cartoes ?? []).map((c) => c.foto_path))

  return (
    <>
      <Cabecalho titulo="Cartões" acao={<Link href="/cartoes/novo" className="botao">+ Novo</Link>} />
      {!cartoes?.length ? (
        <div className="cartao text-center text-stone-600">
          <p>Nenhum cartão ainda.</p>
          <p className="text-sm">Crie uma aba para cada cartão, com a data de fechamento da fatura.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {cartoes.map((c) => (
            <li key={c.id}>
              <Link href={`/cartoes/${c.id}`} className="cartao flex items-center gap-3 hover:ring-marca">
                <Foto url={c.foto_path ? urls.get(c.foto_path) : null} tamanho={52} vazio="💳" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{c.nome}</p>
                  {c.descricao && <p className="truncate text-sm text-stone-600">{c.descricao}</p>}
                  <p className="text-xs text-stone-500">Fecha dia {c.dia_fechamento} · vence dia {c.dia_vencimento}</p>
                </div>
                <span className="text-stone-400" aria-hidden>›</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
