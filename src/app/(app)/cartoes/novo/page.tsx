import Cabecalho from '@/components/Cabecalho'
import FormCartao from '../FormCartao'

export default function NovoCartao() {
  return (
    <>
      <Cabecalho titulo="Novo cartão" voltar="/cartoes" />
      <FormCartao />
    </>
  )
}
