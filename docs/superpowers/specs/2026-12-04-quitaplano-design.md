# QuitaPlano — Design

Data: 2026-12-04

## Intenção

App pessoal de controle de gastos, usado no PC e no celular, por no máximo 4 pessoas. Cada pessoa tem suas próprias finanças e só vê os próprios dados. O objetivo é lançar gastos de forma rápida (com foto), organizá-los por tipo e por cartão, respeitar a data de fechamento de cada fatura e ver graficamente para onde o dinheiro vai em comparação com a renda mensal.

## Objetivos

- Lançar um gasto com valor, data, descrição, foto opcional, tipo e forma de pagamento (cartão ou "fora do cartão").
- Criar e editar **tipos** de gasto, cada um com nome e foto.
- Criar e editar **cartões** (as "abas"), cada um com nome, foto, descrição, dia de fechamento e dia de vencimento. Cada aba mostra os gastos daquele cartão, agrupados por fatura.
- Compras **parceladas**: ao lançar "em N vezes", o app gera N parcelas, cada uma na fatura correta do cartão.
- Informar a **renda mensal**.
- **Gráficos**: gasto por tipo, gasto por cartão, gasto do mês contra a renda e evolução mês a mês.
- Funcionar no PC (navegador) e no celular (instalado na tela inicial), com os mesmos dados nos dois.

## Fora do escopo (não-objetivos)

- Finanças compartilhadas entre usuários.
- Integração com bancos ou Open Finance (tudo é lançado à mão).
- Publicação na Play Store ou na App Store.
- Uso offline (lançar sem internet).
- Notificações ou lembretes de fechamento ou vencimento.
- Cadastro público: as contas são criadas pelo administrador.

## O que faria isso fracassar (anti-objetivos)

- Um usuário conseguir ver os dados de outro.
- Lançar um gasto pelo celular ser lento ou trabalhoso, com muitos campos ou upload demorado da foto.
- Gerar custo mensal de hospedagem.
- Parcela ou gasto cair na fatura errada.

## Restrições

- No máximo 4 usuários, raramente ao mesmo tempo.
- Custo zero: precisa caber nos planos gratuitos do Supabase (500 MB de banco e 1 GB de arquivos) e da Vercel.
- Interface em português (pt-BR) e valores em reais (R$).

## Abordagens consideradas

1. **App web instalável (PWA) com Next.js e Supabase** (escolhida). Um código só para PC e celular, custo zero e entrega mais rápida. Não fica nas lojas de apps.
2. **App nativo com React Native (Expo) e Supabase.** Fica nas lojas, mas a parte do PC fica fraca, a App Store custa US$ 99 por ano e o trabalho é maior.
3. **Flutter com Firebase.** Também tem um código só, mas usa a linguagem Dart, a versão web é mais pesada e não traz vantagem para este caso.

Descartada: guardar os dados só no aparelho, porque o PC e o celular não sincronizariam.

O usuário escolheu a abordagem 1.

## Decisões técnicas

- **Next.js** (App Router) com TypeScript e Tailwind CSS.
- **PWA**: arquivo de manifesto e ícones para que dê para instalar na tela inicial do celular e no PC. Sem suporte offline.
- **Supabase**:
  - **Auth** com e-mail e senha. As contas dos até 4 usuários são criadas pelo administrador no painel do Supabase, e o cadastro público fica desativado. *(decisão minha)*
  - **Postgres** com Row Level Security: toda tabela tem `user_id`, e as políticas só permitem acesso às linhas do próprio usuário.
  - **Storage**: bucket privado para as fotos, com caminho `{user_id}/...` e política que restringe cada usuário à própria pasta.
- **Fotos** comprimidas no navegador antes do upload (lado maior com no máximo 1280 px, JPEG), para o upload ser rápido no celular e o 1 GB gratuito durar bastante. No celular, o campo de foto oferece a câmera diretamente. *(decisão minha)*
- **Gráficos** com Recharts. *(decisão minha)*
- **Hospedagem** na Vercel, plano gratuito.
- **Limite de aparelhos**: o usuário mencionou "no máximo 2 aparelhos" por pessoa (PC e celular). Isso não será bloqueado pelo app, porque com 4 usuários conhecidos não há necessidade. *(decisão minha)*

## Modelo de dados

- **tipos**: id, user_id, nome, foto_url.
- **cartoes**: id, user_id, nome, foto_url, descricao, dia_fechamento (1 a 31), dia_vencimento (1 a 31).
- **rendas**: id, user_id, mes (primeiro dia do mês), valor. Para meses sem registro, vale a renda do mês anterior mais recente, então basta informar quando ela mudar. *(decisão minha)*
- **gastos**: id, user_id, descricao, valor_total, data_compra, foto_url, tipo_id, cartao_id (nulo quando o gasto é fora do cartão), num_parcelas (1 = à vista), encerrado_na_parcela (nulo enquanto o parcelamento está ativo).
- **parcelas**: id, gasto_id, user_id, numero (1 a N), valor, mes_referencia. Todo gasto gera ao menos 1 parcela. Os relatórios e gráficos sempre somam **parcelas**, nunca gastos.

### Regra de fatura

- **Gasto no cartão**: se o dia da compra for **menor ou igual** ao dia de fechamento, a parcela 1 cai na fatura que fecha naquele mês. Se for **maior**, cai na fatura do mês seguinte. A parcela *n* cai *n − 1* meses depois da parcela 1. O `mes_referencia` é o mês de **vencimento** dessa fatura: se o dia de vencimento for menor ou igual ao dia de fechamento, o vencimento fica no mês seguinte ao fechamento. *(decisão minha: considerar o gasto no mês em que a fatura vence, que é quando o dinheiro sai)*
- Quando o dia de fechamento não existe no mês (por exemplo, dia 31 em fevereiro), usa-se o último dia do mês.
- **Gasto fora do cartão** (Pix, dinheiro, débito): cai no mês da data da compra. Se tiver parcelas, cada uma cai no mês seguinte.
- **Divisão do valor**: o valor total dividido por N, arredondado em centavos. A diferença do arredondamento vai para a parcela 1.
- Editar ou excluir um gasto refaz ou apaga todas as suas parcelas. As parcelas só são refeitas se mudar valor, data, cartão ou número de parcelas. Editar só a descrição, o tipo ou a foto não mexe nelas. *(decisão minha)*
- **Encerrar parcelamento** (devolução ou quitação antecipada): na compra parcelada, há a ação "encerrar a partir da parcela X". As parcelas de 1 a X−1 ficam como estão, e as parcelas de X em diante são apagadas. O gasto guarda `encerrado_na_parcela = X`. Ao encerrar, o usuário pode informar um valor pago para quitar, com 0 como padrão em caso de devolução. Se esse valor for maior que zero, vira uma parcela única no mês de referência da parcela X. Um gasto encerrado não pode mais ter o valor, a data, o cartão ou o número de parcelas editados. *(o encerramento foi escolha do usuário; o valor de quitação é decisão minha)*
- **Mudança de fechamento ou vencimento do cartão** vale só para compras lançadas daí em diante. As parcelas já gravadas mantêm o `mes_referencia`, porque o histórico não deve mudar sozinho. *(decisão minha)*

## Telas

1. **Login.**
2. **Início (mês atual, com navegação entre meses)**: renda, total gasto, quanto sobra (com barra), gráfico por tipo e lista das faturas do mês por cartão. Botão "+" sempre visível para lançar um gasto.
3. **Novo ou editar gasto**: valor, descrição, data (hoje por padrão), tipo (lista com as fotos), cartão ou "fora do cartão", parcelas (1x por padrão) e foto.
4. **Cartões**: lista de abas, uma por cartão. Na aba, a fatura atual e as próximas com suas parcelas. Inclui criar e editar cartão.
5. **Tipos**: lista com criar e editar (nome e foto).
6. **Gráficos**: gasto por tipo, gasto por cartão e evolução dos últimos 6 a 12 meses contra a renda.
7. **Renda**: informar ou alterar o valor a partir de um mês.

Layout pensado primeiro para o celular, adaptado para telas largas no PC.

## Exclusão de tipos e cartões

Não é permitido excluir um tipo ou cartão que tenha gastos. O app avisa e oferece editar em vez de excluir. *(decisão minha)*

## Fica a critério de quem constrói

- Estrutura de pastas, componentes e biblioteca de formulários.
- Visual: cores, tipografia e ícones, seguindo um estilo limpo e com toque fácil no celular.
- Estratégia de testes, com cobertura obrigatória da regra de fatura, da geração de parcelas e do encerramento de parcelamento.
