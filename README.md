# QuitaPlano

Controle de gastos pessoal para até 4 pessoas. Cada pessoa tem o próprio login e vê só os próprios dados. Funciona no navegador do PC e pode ser instalado no celular como app.

Stack: Next.js + Supabase (login, banco e fotos) + Vercel (hospedagem). Tudo nos planos gratuitos.

---

## 1. Configuração (uma vez só)

### 1.1 Supabase

1. Crie um projeto em [supabase.com](https://supabase.com), com a região **South America (São Paulo)**.
2. Em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up**.
3. Crie o arquivo `.env.local` na raiz do projeto:

```
NEXT_PUBLIC_SUPABASE_URL=https://<codigo-do-projeto>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...          # só para os testes de banco
SUPABASE_DB_URL=postgresql://postgres.<codigo>:<senha>@aws-0-sa-east-1.pooler.supabase.com:5432/postgres
```

- A URL e as chaves ficam em **Project Settings → API Keys**.
- O `SUPABASE_DB_URL` fica no botão **Connect → Direct → Session pooler**. Troque `[YOUR-PASSWORD]` pela senha do banco, sem os colchetes.
- **Nunca** envie esse arquivo para o git nem compartilhe as chaves `sb_secret_` e a senha do banco.

4. Crie as tabelas (precisa de Node.js 20 ou mais recente):

```bash
npm install
npx supabase db push --remote="<valor de SUPABASE_DB_URL>"
```

### 1.2 Criar os usuários (até 4)

No painel do Supabase, vá em **Authentication → Users → Add user → Create new user**. Informe o e-mail e a senha de cada pessoa e marque **Auto Confirm User**.

Ninguém consegue se cadastrar sozinho pelo app.

---

## 2. Rodar no computador

```bash
npm run dev
```

Depois abra http://localhost:3000.

Testes:

```bash
npm test          # regras de fatura, parcelas, valores e resumos
npm run test:db   # segurança do banco (precisa do .env.local completo)
```

> No Windows, rode os comandos a partir de `C:\QuitaPlano`, com o **C maiúsculo**. Se a pasta for aberta como `c:\`, os testes não encontram o executor.

---

## 3. Publicar na internet (Vercel)

1. Envie o projeto para um repositório no GitHub.
2. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e importe o repositório.
3. Em **Environment Variables**, cadastre só estas duas:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Clique em **Deploy**.
5. No Supabase, vá em **Authentication → URL Configuration** e preencha o **Site URL** com o endereço que a Vercel gerou (por exemplo, `https://quitaplano.vercel.app`).

---

## 4. Instalar como app

- **Android (Chrome):** abra o endereço do app, toque no menu ⋮ e depois em **Instalar app** (ou **Adicionar à tela inicial**).
- **iPhone (Safari):** abra o endereço, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.
- **PC (Chrome ou Edge):** clique no ícone de instalar na barra de endereço.

---

## 5. Como o app calcula as faturas

- Uma compra no cartão **até o dia de fechamento** (inclusive) entra na fatura daquele mês. Depois do fechamento, entra na fatura do mês seguinte.
- O gasto conta no mês em que a fatura **vence**. Se o dia de vencimento for menor ou igual ao de fechamento, o vencimento cai no mês seguinte.
- Se o cartão fecha num dia que o mês não tem (por exemplo, 31 em fevereiro), o fechamento passa para o último dia do mês.
- Nas compras parceladas, cada parcela vai para um mês. A sobra dos centavos fica na 1ª parcela.
- Mudar o dia de fechamento de um cartão só afeta as compras lançadas depois da mudança.
- Use **Encerrar parcelamento** quando devolver um produto (valor 0) ou quitar o restante antes do prazo (informe quanto pagou).

---

## 6. Avisos

- **Projeto gratuito do Supabase pausa depois de 7 dias sem uso.** Se o app parar de carregar, entre no painel do Supabase e clique em **Restore project**.
- O plano gratuito tem 500 MB de banco e 1 GB de fotos. As fotos são reduzidas antes do envio (até 1280 px), então esse espaço dá para muitos anos.
