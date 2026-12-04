import Link from 'next/link'
import Cabecalho from '@/components/Cabecalho'
import Icone from '@/components/Icone'
import CartaoVisual from '@/components/CartaoVisual'
import { exigirUsuario } from '@/lib/supabase/server'
import { urlsAssinadas } from '@/lib/dados'

export default async function PaginaCartoes() {
  const { supabase } = await exigirUsuario()
  const { data: cartoes } = await supabase.from('cartoes').select('id, nome, descricao, foto_path, dia_fechamento, dia_vencimento').order('nome')
  const urls = await urlsAssinadas(supabase, (cartoes ?? []).map((c) => c.foto_path))

  return (
    <>
      <Cabecalho titulo="Cartões" acao={<Link href="/cartoes/novo" className="botao"><Icone nome="mais" /> Novo</Link>} />
      {!cartoes?.length ? (
        <div className="cartao text-center text-suave">
          <p>Nenhum cartão ainda.</p>
          <p className="text-sm">Crie uma aba para cada cartão, com a data de fechamento da fatura.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {cartoes.map((c) => (
            <li key={c.id}>
              <Link href={`/cartoes/${c.id}`} className="block rounded-2xl transition-transform hover:-translate-y-0.5 active:scale-[0.98]" aria-label={`Abrir ${c.nome}`}>
                <CartaoVisual
                  nome={c.nome}
                  descricao={c.descricao}
                  fotoUrl={c.foto_path ? urls.get(c.foto_path) : null}
                  diaFechamento={c.dia_fechamento}
                  diaVencimento={c.dia_vencimento}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
