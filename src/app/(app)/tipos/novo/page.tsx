import Cabecalho from '@/components/Cabecalho'
import FormTipo from '../FormTipo'

export default function NovoTipo() {
  return (
    <>
      <Cabecalho titulo="Novo tipo" voltar="/tipos" />
      <FormTipo />
    </>
  )
}
