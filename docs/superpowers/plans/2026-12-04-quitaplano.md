# QuitaPlano Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an installable web app (PC + phone) where up to 4 users each track their own expenses with photos, custom types, credit cards with billing cycles, installments, monthly income and charts.

**Architecture:** Next.js App Router app talking directly to Supabase (Auth, Postgres with RLS, private Storage). All billing/installment math lives in pure TypeScript modules under `src/lib/` and is unit-tested. Writes that touch `gastos` + `parcelas` go through two Postgres functions (`salvar_gasto`, `encerrar_parcelamento`) so they are atomic. Photos are compressed in the browser and uploaded straight to Storage. Only the file path is stored in the database.

**Tech Stack:** Next.js (latest, App Router, TypeScript, Tailwind CSS), `@supabase/supabase-js` + `@supabase/ssr`, Recharts, Vitest, Supabase CLI (via `npx supabase`), Vercel.

**Spec:** `docs/superpowers/specs/2026-12-04-quitaplano-design.md`

## Global Constraints

- All UI text in Portuguese (pt-BR); money shown as `R$ 1.234,56` via `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Money is stored and computed as **integer centavos** (`bigint` in Postgres, `number` in TS). Never use floats for money.
- A month is the string type `Mes` = `'YYYY-MM'` in TS and a `date` on the 1st of the month in Postgres.
- Zero running cost: Supabase free plan (500 MB DB, 1 GB Storage) + Vercel Hobby. No paid services.
- No public sign-up. Accounts are created by the admin in the Supabase dashboard.
- Every table has `user_id` and RLS that restricts every operation to `user_id = auth.uid()`. Storage bucket `fotos` is private and restricted to the `{user_id}/` folder.
- No offline mode, no notifications, no bank integration, no app-store packaging (spec non-goals).
- Mobile-first layout that adapts to wide screens.
- Docker is **not** installed on this machine. Use a hosted Supabase project, not `supabase start`.
- Secrets live in `.env.local` (git-ignored). Never commit them.

## Review Focus

1. **Closing day that doesn't exist in the month** (e.g. card closes on the 31st, purchase in February or November): the closing day becomes the month's last day. Tested in Task 2 (`fecha 31 em fevereiro`, `fecha 31 em novembro`).
2. **Due day before or equal to closing day, across a year boundary** (closes 25, due 5, purchase late December): the bill must land in the next year's month. Tested in Task 2 (`vence no ano seguinte`).
3. **Amount that doesn't divide evenly or is smaller than the installment count** (R$ 100,00 in 3x; 2 centavos in 3x): parcels must sum exactly to the total; impossible splits are rejected, not stored as zero. Tested in Task 2 (`dividirValor` cases, `rejeita valor menor que parcelas`).
4. **pt-BR money typing on a phone keyboard** (`1.234,56`, `10,5`, `R$ 25`, `10.50`, empty, `abc`, `0`): must parse to the right centavos or be rejected. Tested in Task 1 (`parseValorBRL` table).
5. **Another user's data** (guessing an id, uploading into another user's photo folder, referencing someone else's `tipo_id`): must fail. Tested in Task 3 (`rls.test.ts`).

---

## File Structure

```
supabase/migrations/20261204000000_inicial.sql   schema, RLS, storage, RPCs
src/lib/mes.ts            Mes helpers (add months, format, convert)
src/lib/dinheiro.ts       formatBRL, parseValorBRL
src/lib/fatura.ts         billing rule, installment generation, regeneration check
src/lib/resumo.ts         income-of-month, monthly totals, per-type/per-card, evolution
src/lib/imagem.ts         resize math + browser compression + upload
src/lib/supabase/client.ts   browser client
src/lib/supabase/server.ts   server client (cookies)
src/lib/supabase/proxy.ts    session refresh helper for the proxy/middleware
src/lib/dados.ts          server-side loaders (parcelas with tipo/cartão, signed URLs)
src/types/db.ts           generated Supabase types
src/proxy.ts              auth gate (named middleware.ts if installed Next < 16)
src/components/           CampoFoto, CampoValor, SeletorTipo, SeletorMes, NavApp, graficos/*
src/app/login/            login page + action
src/app/(app)/            authenticated area: layout, page (Início), gastos, cartoes, tipos, graficos, renda
src/app/manifest.ts       PWA manifest
public/icons/             icon-192.png, icon-512.png, apple-touch-icon.png
tests/unit/               Vitest unit tests (pure modules)
tests/db/                 Vitest integration tests against the hosted Supabase project
README.md                 setup, user creation, deploy
```

---

### Task 1: Project scaffold + month and money helpers

**Files:**
- Create: project via `create-next-app`, `vitest.config.ts`, `src/lib/mes.ts`, `src/lib/dinheiro.ts`
- Test: `tests/unit/mes.test.ts`, `tests/unit/dinheiro.test.ts`

**Interfaces:**
- Produces:
  - `type Mes = string` (`'YYYY-MM'`)
  - `mesDeData(dataISO: string): Mes` (`'2026-12-04'` → `'2026-12'`)
  - `addMeses(mes: Mes, n: number): Mes`
  - `mesParaData(mes: Mes): string` (`'2026-12'` → `'2026-12-01'`)
  - `ultimoDiaDoMes(mes: Mes): number`
  - `nomeMes(mes: Mes): string` (`'2026-12'` → `'dezembro de 2026'`)
  - `mesAtual(): Mes`
  - `formatBRL(centavos: number): string`
  - `parseValorBRL(texto: string): number | null` (centavos, `null` if invalid or ≤ 0)

- [ ] **Step 1: Scaffold.** In `c:\QuitaPlano` (folder already contains `docs/`): `git init`, then `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm` (if it refuses because of the non-empty folder, scaffold into a temp folder and move the files in). Install: `npm i @supabase/supabase-js @supabase/ssr recharts` and `npm i -D vitest`. Add scripts `"test": "vitest run tests/unit"` and `"test:db": "vitest run tests/db"`. Set `<html lang="pt-BR">` in `src/app/layout.tsx`. Make sure `.gitignore` covers `.env*.local`.

- [ ] **Step 2: Write failing tests**

```ts
// tests/unit/mes.test.ts
expect(mesDeData('2026-12-04')).toBe('2026-12')
expect(addMeses('2026-12', 1)).toBe('2027-01')
expect(addMeses('2027-01', -1)).toBe('2026-12')
expect(addMeses('2026-11', 14)).toBe('2028-01')
expect(mesParaData('2026-03')).toBe('2026-03-01')
expect(ultimoDiaDoMes('2027-02')).toBe(28)
expect(ultimoDiaDoMes('2028-02')).toBe(29)
expect(ultimoDiaDoMes('2026-11')).toBe(30)
expect(nomeMes('2026-12')).toBe('dezembro de 2026')

// tests/unit/dinheiro.test.ts  (normalize \u00a0 to ' ' before comparing)
expect(formatBRL(123456)).toBe('R$ 1.234,56')
expect(formatBRL(5)).toBe('R$ 0,05')
it.each([
  ['1.234,56', 123456], ['10,5', 1050], ['10', 1000], ['R$ 25', 2500],
  [' 7,00 ', 700], ['10.50', 1050], ['1.000', 100000], ['0,01', 1],
  ['', null], ['abc', null], ['0', null], ['-5', null], ['1,234', null],
])('parseValorBRL(%s)', (txt, esperado) => expect(parseValorBRL(txt)).toBe(esperado))
```

- [ ] **Step 3: Run** `npm test`. Expected: FAIL (modules not found).

- [ ] **Step 4: Implement** `src/lib/mes.ts` and `src/lib/dinheiro.ts` with the signatures above. Do month math on integers (year*12+month), not `Date`, to avoid timezone drift. `parseValorBRL` rules: strip `R$` and spaces. If a `,` is present, `.` is a thousands separator and `,` is the decimal separator with 1–2 digits after it. With no `,`, a single `.` followed by exactly 1–2 digits is decimal, and otherwise dots are thousands separators. Anything else returns `null`.

- [ ] **Step 5: Run** `npm test` → PASS. Also `npm run build` → succeeds.

- [ ] **Step 6: Commit** `git add -A && git commit -m "chore: scaffold Next.js app with month and money helpers"`

---

### Task 2: Billing rule and installment generation

**Files:**
- Create: `src/lib/fatura.ts`
- Test: `tests/unit/fatura.test.ts`

**Interfaces:**
- Consumes: `Mes`, `mesDeData`, `addMeses`, `ultimoDiaDoMes` (Task 1)
- Produces:
  - `type RegraCartao = { diaFechamento: number; diaVencimento: number }`
  - `type ParcelaGerada = { numero: number; valorCentavos: number; mesReferencia: Mes }`
  - `mesPrimeiraParcela(dataCompra: string, cartao: RegraCartao | null): Mes`
  - `dividirValor(totalCentavos: number, n: number): number[]`
  - `gerarParcelas(i: { valorCentavos: number; dataCompra: string; numParcelas: number; cartao: RegraCartao | null }): ParcelaGerada[]`
  - `type CamposParcelamento = { valorCentavos: number; dataCompra: string; cartaoId: string | null; numParcelas: number }`
  - `precisaRegerarParcelas(antes: CamposParcelamento, depois: CamposParcelamento): boolean`
  - `const MAX_PARCELAS = 48`

Rule (spec, "Regra de fatura"): effective closing day = `min(diaFechamento, ultimoDiaDoMes(mês da compra))`. If the purchase day is ≤ the effective closing day, the bill closes in the purchase month, otherwise in the next month. The due month is the closing month if `diaVencimento > diaFechamento`, otherwise the closing month + 1. The installment month is the **due month**. Installment *n* = first + (n−1) months. With no card, the first installment is in the purchase month.

- [ ] **Step 1: Write failing tests**

```ts
const nubank = { diaFechamento: 10, diaVencimento: 17 }
const fecha25 = { diaFechamento: 25, diaVencimento: 5 }
const fecha31 = { diaFechamento: 31, diaVencimento: 10 }

test('compra no dia do fechamento entra na fatura do mês', () =>
  expect(mesPrimeiraParcela('2026-12-10', nubank)).toBe('2026-12'))
test('compra após fechamento vai para o mês seguinte', () =>
  expect(mesPrimeiraParcela('2026-12-11', nubank)).toBe('2027-01'))
test('vence no ano seguinte', () => {
  expect(mesPrimeiraParcela('2026-12-20', fecha25)).toBe('2027-01')
  expect(mesPrimeiraParcela('2026-12-26', fecha25)).toBe('2027-02')
})
test('fecha 31 em fevereiro', () =>
  expect(mesPrimeiraParcela('2027-02-28', fecha31)).toBe('2027-03'))
test('fecha 31 em novembro', () =>
  expect(mesPrimeiraParcela('2026-11-30', fecha31)).toBe('2026-12'))
test('vencimento igual ao fechamento conta como mês seguinte', () =>
  expect(mesPrimeiraParcela('2026-12-01', { diaFechamento: 10, diaVencimento: 10 })).toBe('2027-01'))
test('fora do cartão usa o mês da compra', () =>
  expect(mesPrimeiraParcela('2026-12-15', null)).toBe('2026-12'))

test('dividirValor', () => {
  expect(dividirValor(10000, 3)).toEqual([3334, 3333, 3333])
  expect(dividirValor(100, 3)).toEqual([34, 33, 33])
  expect(dividirValor(500, 1)).toEqual([500])
  expect(dividirValor(1000, 4)).toEqual([250, 250, 250, 250])
})
test('gerarParcelas no cartão', () =>
  expect(gerarParcelas({ valorCentavos: 10000, dataCompra: '2026-11-20', numParcelas: 3, cartao: nubank })).toEqual([
    { numero: 1, valorCentavos: 3334, mesReferencia: '2026-12' },
    { numero: 2, valorCentavos: 3333, mesReferencia: '2027-01' },
    { numero: 3, valorCentavos: 3333, mesReferencia: '2027-02' },
  ]))
test('gerarParcelas fora do cartão', () =>
  expect(gerarParcelas({ valorCentavos: 2000, dataCompra: '2026-12-31', numParcelas: 2, cartao: null })
    .map(p => p.mesReferencia)).toEqual(['2026-12', '2027-01']))
test('rejeita valor menor que parcelas', () =>
  expect(() => gerarParcelas({ valorCentavos: 2, dataCompra: '2026-12-01', numParcelas: 3, cartao: null })).toThrow())
test('rejeita parcelas fora de 1..48', () => {
  expect(() => gerarParcelas({ valorCentavos: 1000, dataCompra: '2026-12-01', numParcelas: 0, cartao: null })).toThrow()
  expect(() => gerarParcelas({ valorCentavos: 1000, dataCompra: '2026-12-01', numParcelas: 49, cartao: null })).toThrow()
})

const base = { valorCentavos: 1000, dataCompra: '2026-12-01', cartaoId: 'a', numParcelas: 2 }
test('precisaRegerarParcelas', () => {
  expect(precisaRegerarParcelas(base, { ...base })).toBe(false)
  expect(precisaRegerarParcelas(base, { ...base, valorCentavos: 1001 })).toBe(true)
  expect(precisaRegerarParcelas(base, { ...base, dataCompra: '2026-12-02' })).toBe(true)
  expect(precisaRegerarParcelas(base, { ...base, cartaoId: null })).toBe(true)
  expect(precisaRegerarParcelas(base, { ...base, numParcelas: 3 })).toBe(true)
})
```

- [ ] **Step 2: Run** `npm test` → FAIL.
- [ ] **Step 3: Implement** `src/lib/fatura.ts` with the interfaces above. `dividirValor` gives each parcel `floor(total/n)` and adds the remainder to parcel 1.
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Commit** `git commit -am "feat: billing cycle rule and installment generation"` (add the new files first).

---

### Task 3: Database schema, RLS, storage and RPCs

**Human step first (the executor asks the user and waits):** create a free project at supabase.com, then put these in `.env.local`:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (used only by `tests/db`). Run `npx supabase login` and `npx supabase link --project-ref <ref>` (asks for the DB password). In Auth settings, turn **off** "Allow new users to sign up".

**Files:**
- Create: `supabase/migrations/20261204000000_inicial.sql`, `src/types/db.ts`
- Test: `tests/db/rls.test.ts`, `tests/db/helpers.ts`

**Interfaces:**
- Produces (Postgres, all `security invoker` so RLS applies):
  - Tables `tipos`, `cartoes`, `rendas`, `gastos`, `parcelas` (columns below)
  - `salvar_gasto(p_id uuid, p_descricao text, p_valor_centavos bigint, p_data_compra date, p_foto_path text, p_tipo_id uuid, p_cartao_id uuid, p_num_parcelas int, p_parcelas jsonb) returns uuid`. `p_id null` inserts and `p_id` set updates. `p_parcelas` is `[{numero, valor_centavos, mes_referencia:'YYYY-MM-01'}]` or `null`, where `null` means "keep the existing parcels" (only valid on update). It raises `'gasto encerrado'` if the expense is closed and any of value/date/card/installment count would change, or if `p_parcelas` is not null.
  - `encerrar_parcelamento(p_gasto_id uuid, p_a_partir int, p_valor_quitacao_centavos bigint) returns void`. Requires `num_parcelas >= 2`, `2 <= p_a_partir <= num_parcelas`, not already closed, and `p_valor_quitacao_centavos >= 0`. It reads `mes_referencia` of parcel `p_a_partir`, deletes parcels with `numero >= p_a_partir`, inserts parcel `numero = p_a_partir` with the payoff value in that month if the value is > 0, and sets `encerrado_na_parcela`.
  - Storage bucket `fotos` (private)
  - `src/types/db.ts` from `npx supabase gen types typescript --linked > src/types/db.ts`

Schema (exact):

```sql
create table tipos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nome text not null check (length(trim(nome)) > 0),
  foto_path text,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create table cartoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nome text not null check (length(trim(nome)) > 0),
  foto_path text,
  descricao text,
  dia_fechamento smallint not null check (dia_fechamento between 1 and 31),
  dia_vencimento smallint not null check (dia_vencimento between 1 and 31),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create table rendas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  mes date not null check (extract(day from mes) = 1),
  valor_centavos bigint not null check (valor_centavos >= 0),
  unique (user_id, mes)
);
create table gastos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  descricao text not null default '',
  valor_centavos bigint not null check (valor_centavos > 0),
  data_compra date not null,
  foto_path text,
  tipo_id uuid not null,
  cartao_id uuid,
  num_parcelas smallint not null default 1 check (num_parcelas between 1 and 48),
  encerrado_na_parcela smallint check (encerrado_na_parcela between 2 and num_parcelas),
  created_at timestamptz not null default now(),
  foreign key (tipo_id, user_id) references tipos (id, user_id) on delete restrict,
  foreign key (cartao_id, user_id) references cartoes (id, user_id) on delete restrict
);
create table parcelas (
  id uuid primary key default gen_random_uuid(),
  gasto_id uuid not null references gastos on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  numero smallint not null,
  valor_centavos bigint not null check (valor_centavos > 0),
  mes_referencia date not null check (extract(day from mes_referencia) = 1),
  unique (gasto_id, numero)
);
create index on parcelas (user_id, mes_referencia);
```

The composite foreign keys stop a user from attaching another user's type or card. On every table: `enable row level security` plus one policy `for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())`. Storage: insert bucket `fotos` (`public = false`), then add policies on `storage.objects` for select/insert/update/delete with `bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text`. Grant `execute` on both functions to `authenticated`.

- [ ] **Step 1: Write failing tests** in `tests/db/rls.test.ts`. `helpers.ts` uses the secret key to create two throwaway users (`teste-a-<random>@quitaplano.test`, `teste-b-…`), returns a signed-in client for each (publishable key) and deletes the users in `afterAll`.

```ts
test('B não vê tipos de A')              // A inserts tipo; B select by id → [] ; B update/delete affect 0 rows
test('B não usa tipo de A em gasto')     // B salvar_gasto with A's tipo_id → error (FK)
test('B não envia foto na pasta de A')   // B upload `${A.id}/x.jpg` → error; B upload `${B.id}/x.jpg` → ok
test('B não lê foto de A')               // A uploads; B createSignedUrl on A's path → error
test('salvar_gasto cria gasto e parcelas atomicamente')  // 3 parcels in; select parcelas → 3 rows; bad parcel (valor 0) → error and no gasto row left
test('salvar_gasto com p_parcelas null mantém parcelas') // update descricao only → same parcel ids
test('encerrar_parcelamento quitação')   // 10x of 1000 → encerrar(…, 4, 5000): parcels 1-3 unchanged, parcel 4 = 5000 in old month of parcel 4, none ≥5; gasto.encerrado_na_parcela = 4
test('encerrar_parcelamento devolução')  // encerrar(…, 4, 0) → only parcels 1-3 remain
test('encerrar valida limites')          // a_partir 1 → error; a_partir 11 → error; second encerrar → error; num_parcelas 1 → error
test('gasto encerrado não muda valor')   // salvar_gasto changing valor on closed gasto → error 'gasto encerrado'
test('excluir tipo com gastos falha')    // delete tipo referenced → error code '23503'
```

- [ ] **Step 2: Run** `npm run test:db`. Expected: FAIL (tables don't exist).
- [ ] **Step 3: Write the migration** with the schema, RLS, storage and both functions above. Apply with `npx supabase db push`. Generate `src/types/db.ts`.
- [ ] **Step 4: Run** `npm run test:db` → PASS.
- [ ] **Step 5: Commit** migration, types and tests (not `.env.local`): `git commit -m "feat: database schema with RLS, storage and atomic RPCs"`

---

### Task 4: Auth, protected area and app shell

**Files:**
- Create: `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/proxy.ts`, `src/proxy.ts` (or `src/middleware.ts` if the installed Next major is < 16), `src/app/login/page.tsx`, `src/app/login/actions.ts`, `src/app/(app)/layout.tsx`, `src/components/NavApp.tsx`
- Remove: the default `src/app/page.tsx` (replaced by `src/app/(app)/page.tsx`)

**Interfaces:**
- Produces:
  - `createClient()` in `client.ts` (browser) and `async createClient()` in `server.ts`, both typed with `Database` from `src/types/db.ts`
  - `entrar(formData)` and `sair()` server actions in `src/app/login/actions.ts`
  - Authenticated layout with `NavApp` (bottom bar on mobile, sidebar ≥ `md`): **Início** `/`, **Cartões** `/cartoes`, **Gráficos** `/graficos`, **Tipos** `/tipos`, **Renda** `/renda`, **Sair**
  - Placeholder `src/app/(app)/page.tsx` showing "Início", which Task 9 replaces

- [ ] **Step 1: Implement** the clients and proxy following the current `@supabase/ssr` Next.js guide (`getAll`/`setAll` cookies; the proxy refreshes the session via `supabase.auth.getUser()`). Unauthenticated requests to anything except `/login` and static/PWA assets (`/manifest.webmanifest`, `/icons/*`, `/_next/*`) redirect to `/login`. A logged-in user on `/login` redirects to `/`.
- [ ] **Step 2: Login page:** e-mail + password, pt-BR. On failure show "E-mail ou senha incorretos." No sign-up link.
- [ ] **Step 3: Verify:** `npm run build && npm run lint` pass. With `npm run dev`, create a user in the Supabase dashboard (Authentication → Add user). Check: `/` redirects to `/login`, a wrong password shows the error, a correct one lands on Início, Sair returns to `/login`, and at 390 px wide the nav sits at the bottom.
- [ ] **Step 4: Commit** `git commit -m "feat: login, protected area and navigation"`

---

### Task 5: Photo compression, upload and photo field

**Files:**
- Create: `src/lib/imagem.ts`, `src/components/CampoFoto.tsx`, `src/components/CampoValor.tsx`, `src/lib/dados.ts`
- Test: `tests/unit/imagem.test.ts`

**Interfaces:**
- Consumes: browser `createClient()` (Task 4), `parseValorBRL` (Task 1)
- Produces:
  - `dimensoesReduzidas(largura: number, altura: number, max = 1280): { largura: number; altura: number }`
  - `comprimirImagem(arquivo: File): Promise<Blob>` (canvas → JPEG, quality 0.8, longest side ≤ 1280)
  - `enviarFoto(arquivo: File, pasta: 'gastos' | 'tipos' | 'cartoes'): Promise<string>` returns the path `{userId}/{pasta}/{uuid}.jpg`
  - `removerFoto(path: string): Promise<void>`
  - `<CampoFoto name="foto_path" pasta=… pathInicial?: string | null urlInicial?: string | null />`. It renders `<input type="file" accept="image/*">` **without** `capture` (so the phone offers both camera and gallery) plus a preview. It uploads on selection and writes the path into a hidden input named `name`, shows "Enviando foto…" during upload, and has a "Remover foto" button.
  - `<CampoValor name="valor" valorInicialCentavos?: number />`: `inputMode="decimal"` text input with live validation via `parseValorBRL`
  - `urlsAssinadas(supabase, paths: (string | null)[]): Promise<Map<string, string>>` in `src/lib/dados.ts` (`createSignedUrls`, 1 h)

- [ ] **Step 1: Failing test**

```ts
expect(dimensoesReduzidas(4000, 3000)).toEqual({ largura: 1280, altura: 960 })
expect(dimensoesReduzidas(3000, 4000)).toEqual({ largura: 960, altura: 1280 })
expect(dimensoesReduzidas(800, 600)).toEqual({ largura: 800, altura: 600 })
expect(dimensoesReduzidas(1281, 1)).toEqual({ largura: 1280, altura: 1 })
```

- [ ] **Step 2: Run** `npm test` → FAIL. **Step 3: Implement**. **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Verify** in Task 6 (first page that uses the field). Commit now: `git commit -m "feat: client-side photo compression and upload field"`

---

### Task 6: Tipos (create, edit, delete)

**Files:**
- Create: `src/app/(app)/tipos/page.tsx`, `src/app/(app)/tipos/novo/page.tsx`, `src/app/(app)/tipos/[id]/page.tsx`, `src/app/(app)/tipos/actions.ts`, `src/app/(app)/tipos/FormTipo.tsx`, `src/components/SeletorTipo.tsx`

**Interfaces:**
- Consumes: `CampoFoto`, `urlsAssinadas`, `removerFoto` (Task 5), server `createClient` (Task 4)
- Produces:
  - Server actions `salvarTipo(formData)` (fields `id?`, `nome`, `foto_path`) and `excluirTipo(id: string)`
  - `<SeletorTipo name="tipo_id" tipos={{id, nome, fotoUrl}[]} valorInicial? />`: grid of photo tiles, one tap to select, used by the expense form

- [ ] **Step 1: Implement.** The list shows a photo and name per type. An empty name is rejected with "Informe um nome." When delete hits Postgres `23503`, show exactly "Este tipo tem gastos lançados. Edite em vez de excluir." Replacing or removing a photo deletes the old file from Storage.
- [ ] **Step 2: Verify:** `npm run build && npm run lint`. On the dev server at 390 px: create "Mercado" with a photo taken from a file, edit the name, delete a type with no expenses. (Deleting a type that has expenses gets checked in Task 8.)
- [ ] **Step 3: Commit** `git commit -m "feat: expense types with photos"`

---

### Task 7: Cartões (tabs with photo, description, closing and due days)

**Files:**
- Create: `src/app/(app)/cartoes/page.tsx`, `src/app/(app)/cartoes/novo/page.tsx`, `src/app/(app)/cartoes/[id]/page.tsx` (the tab), `src/app/(app)/cartoes/[id]/editar/page.tsx`, `src/app/(app)/cartoes/actions.ts`, `src/app/(app)/cartoes/FormCartao.tsx`
- Modify: `src/lib/dados.ts`

**Interfaces:**
- Consumes: Task 5 components, `formatBRL`, `nomeMes`, `addMeses`, `mesAtual`
- Produces:
  - Server actions `salvarCartao(formData)` (fields `id?`, `nome`, `descricao`, `foto_path`, `dia_fechamento`, `dia_vencimento`) and `excluirCartao(id)`
  - `carregarFaturasCartao(supabase, cartaoId: string, de: Mes, ate: Mes): Promise<{ mes: Mes; totalCentavos: number; parcelas: { gastoId: string; descricao: string; numero: number; numParcelas: number; valorCentavos: number; tipoNome: string }[] }[]>` in `src/lib/dados.ts`

- [ ] **Step 1: Implement.** `/cartoes` lists the cards as tabs (photo, name, description). The tab page `/cartoes/[id]` shows the current bill (`mesAtual()`) and the next 5 bills. Each bill shows its total and parcels formatted as "Geladeira — 3/10 — R$ 250,00". Days must be 1–31, otherwise show "Dia deve ser entre 1 e 31." The edit form shows the note "Mudanças nos dias valem só para compras novas." Deleting a card with expenses shows "Este cartão tem gastos lançados. Edite em vez de excluir."
- [ ] **Step 2: Verify:** build and lint pass. Create "Nubank" (closes 10, due 17) with a photo and description, and open its tab (empty bills).
- [ ] **Step 3: Commit** `git commit -m "feat: credit card tabs with billing days"`

---

### Task 8: Gastos (create, edit, delete, close installments)

**Files:**
- Create: `src/app/(app)/gastos/novo/page.tsx`, `src/app/(app)/gastos/[id]/page.tsx`, `src/app/(app)/gastos/actions.ts`, `src/app/(app)/gastos/FormGasto.tsx`, `src/app/(app)/gastos/EncerrarParcelamento.tsx`

**Interfaces:**
- Consumes: `gerarParcelas`, `precisaRegerarParcelas`, `MAX_PARCELAS` (Task 2); `salvar_gasto`, `encerrar_parcelamento` (Task 3); `CampoFoto`, `CampoValor` (Task 5); `SeletorTipo` (Task 6)
- Produces:
  - Server actions `salvarGasto(formData)` (fields `id?`, `valor`, `descricao`, `data_compra`, `tipo_id`, `cartao_id` (`''` = fora do cartão), `num_parcelas`, `foto_path`), `excluirGasto(id)`, `encerrarParcelamento(gastoId, aPartir: number, valorQuitacao: string)`

- [ ] **Step 1: Implement `salvarGasto`.** Parse the value with `parseValorBRL` (rejected → "Valor inválido."). Load the selected card's days. On create, always call `gerarParcelas`. On update, load the stored row and call `gerarParcelas` only if `precisaRegerarParcelas` is true, otherwise send `p_parcelas: null`. Map `mesReferencia` with `mesParaData`. A `gerarParcelas` throw shows "Valor pequeno demais para esse número de parcelas." Redirect to `/?mes=<mês da 1ª parcela>`.
- [ ] **Step 2: Form.** Order: Valor, Tipo (`SeletorTipo`), Cartão (select with "Fora do cartão" first), Parcelas (1–48, default 1, shown as "1x" etc.), Data (default today), Descrição, Foto. The date defaults to today in America/Sao_Paulo. With no types yet, show "Crie um tipo primeiro" linking to `/tipos/novo`. If the expense is closed (`encerrado_na_parcela` set), disable value, date, card and installments, and show "Parcelamento encerrado na parcela X".
- [ ] **Step 3: Close installments.** `EncerrarParcelamento` shows only when `num_parcelas >= 2` and the expense isn't closed. It has a "A partir da parcela" select (2..N), a "Valor pago para quitar" field (default `0`; empty counts as 0; otherwise `parseValorBRL`) and a confirmation. Call the RPC.
- [ ] **Step 4: Delete.** `excluirGasto` deletes the row (parcels cascade) and the photo, after a confirmation.
- [ ] **Step 5: Verify:** build and lint pass. On the dev server, with Nubank (10/17):
  - R$ 100,00 in 3x on 2026-11-20 → the card tab shows 33,34 in Dec/2026, 33,33 in Jan and 33,33 in Feb.
  - Edit only the description → the bills are unchanged.
  - Change to 2x → the bills become 50,00 + 50,00.
  - R$ 1.000,00 in 10x, close from parcel 4 with R$ 500,00 → parcels 1–3 stay at 100,00, Mar shows 500,00, and later months are empty.
  - Try deleting the type used → the Task 6 message appears.
- [ ] **Step 6: Commit** `git commit -m "feat: expenses with installments and early closing"`

---

### Task 9: Income, summaries and Início screen

**Files:**
- Create: `src/lib/resumo.ts`, `src/app/(app)/renda/page.tsx`, `src/app/(app)/renda/actions.ts`, `src/components/SeletorMes.tsx`, `src/components/graficos/GraficoPorTipo.tsx`
- Modify: `src/app/(app)/page.tsx`, `src/lib/dados.ts`
- Test: `tests/unit/resumo.test.ts`

**Interfaces:**
- Produces:
  - `type ParcelaComInfo = { valorCentavos: number; mesReferencia: Mes; tipoId: string; tipoNome: string; cartaoId: string | null; cartaoNome: string | null }`
  - `type Renda = { mes: Mes; valorCentavos: number }`
  - `rendaDoMes(rendas: Renda[], mes: Mes): number` (latest entry with `mes <= alvo`, or 0)
  - `resumoDoMes(parcelas: ParcelaComInfo[], rendas: Renda[], mes: Mes): { rendaCentavos: number; gastoCentavos: number; sobraCentavos: number }`
  - `totaisPorTipo(parcelas, mes): { tipoId: string; nome: string; totalCentavos: number }[]` (descending)
  - `totaisPorCartao(parcelas, mes): { cartaoId: string | null; nome: string; totalCentavos: number }[]` (`null` → nome `'Fora do cartão'`, descending)
  - `evolucao(parcelas, rendas, meses: Mes[]): { mes: Mes; gastoCentavos: number; rendaCentavos: number }[]`
  - `carregarParcelas(supabase, de: Mes, ate: Mes): Promise<ParcelaComInfo[]>` and `carregarRendas(supabase): Promise<Renda[]>` in `dados.ts`
  - `salvarRenda(formData)` (fields `mes`, `valor`) upserting on `(user_id, mes)`
  - `<SeletorMes mes={Mes} />` (‹ dezembro de 2026 ›, links that change `?mes=`)

- [ ] **Step 1: Failing tests**

```ts
const rendas = [{ mes: '2026-10', valorCentavos: 500000 }, { mes: '2027-01', valorCentavos: 600000 }]
expect(rendaDoMes(rendas, '2026-09')).toBe(0)
expect(rendaDoMes(rendas, '2026-12')).toBe(500000)
expect(rendaDoMes(rendas, '2027-03')).toBe(600000)

const p = (mes, valor, tipo, cartao) => ({ valorCentavos: valor, mesReferencia: mes, tipoId: tipo, tipoNome: tipo.toUpperCase(), cartaoId: cartao, cartaoNome: cartao && cartao.toUpperCase() })
const parcelas = [p('2026-12', 1000, 'm', 'nu'), p('2026-12', 3000, 'g', null), p('2026-12', 500, 'm', null), p('2027-01', 999, 'm', 'nu')]
expect(resumoDoMes(parcelas, rendas, '2026-12')).toEqual({ rendaCentavos: 500000, gastoCentavos: 4500, sobraCentavos: 495500 })
expect(totaisPorTipo(parcelas, '2026-12')).toEqual([{ tipoId: 'g', nome: 'G', totalCentavos: 3000 }, { tipoId: 'm', nome: 'M', totalCentavos: 1500 }])
expect(totaisPorCartao(parcelas, '2026-12')).toEqual([{ cartaoId: null, nome: 'Fora do cartão', totalCentavos: 3500 }, { cartaoId: 'nu', nome: 'NU', totalCentavos: 1000 }])
expect(evolucao(parcelas, rendas, ['2026-12', '2027-01'])).toEqual([
  { mes: '2026-12', gastoCentavos: 4500, rendaCentavos: 500000 },
  { mes: '2027-01', gastoCentavos: 999, rendaCentavos: 600000 },
])
```

- [ ] **Step 2: Run** `npm test` → FAIL. **Step 3: Implement** `resumo.ts` and the loaders. **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Renda page.** Form "A partir de" (month, default current) + "Valor" (`CampoValor`) plus a history list (month → value, newest first). Note: "A renda vale para os meses seguintes até você mudar."
- [ ] **Step 6: Início** (`/?mes=YYYY-MM`, default `mesAtual()`). Shows `SeletorMes`, Renda / Gasto / Sobra with a progress bar (red when gasto > renda and sobra negative), the per-type donut (`GraficoPorTipo`, Recharts, client component, legend with type names and values), "Faturas do mês" (one row per card with photo + total, linking to the tab, plus a "Fora do cartão" row) and a floating "+" button to `/gastos/novo`. Without income, show "Informe sua renda" linking to `/renda`.
- [ ] **Step 7: Verify:** build and lint pass. Check the Task 8 data on Dec/2026 and that the numbers match the card tab. Navigate months.
- [ ] **Step 8: Commit** `git commit -m "feat: income, monthly summary and home screen"`

---

### Task 10: Gráficos screen

**Files:**
- Create: `src/app/(app)/graficos/page.tsx`, `src/components/graficos/GraficoPorCartao.tsx`, `src/components/graficos/GraficoEvolucao.tsx`

**Interfaces:**
- Consumes: `totaisPorTipo`, `totaisPorCartao`, `evolucao`, `carregarParcelas`, `carregarRendas` (Task 9), `GraficoPorTipo` (Task 9)

- [ ] **Step 1: Implement.** It has a period switch (6 or 12 months, `?periodo=6|12`, default 6, ending at the current month), plus `SeletorMes` for the per-type and per-card charts. Charts: per type (reuse `GraficoPorTipo`), per card (horizontal bars), and evolution (bars = gasto per month, line = renda). Tooltips use `formatBRL`. Charts must stay readable at 390 px width (`ResponsiveContainer`).
- [ ] **Step 2: Verify:** build and lint pass, and the charts render with the Task 8 data on mobile width and desktop width.
- [ ] **Step 3: Commit** `git commit -m "feat: charts page"`

---

### Task 11: PWA install, README and deploy

**Files:**
- Create: `src/app/manifest.ts`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`, `scripts/gerar-icones.mjs`, `README.md`
- Modify: `src/app/layout.tsx` (metadata: `appleWebApp: { capable: true, title: 'QuitaPlano' }`, apple-touch-icon, `themeColor` via `viewport`)

- [ ] **Step 1: Manifest:** `name: 'QuitaPlano'`, `short_name: 'QuitaPlano'`, `lang: 'pt-BR'`, `start_url: '/'`, `display: 'standalone'`, plus theme/background colors from the app palette and the 192/512 icons (512 also with `purpose: 'maskable'`). Generate the PNGs from one SVG with `scripts/gerar-icones.mjs` (sharp).
- [ ] **Step 2: README (pt-BR):** create the Supabase project, fill `.env.local`, `npx supabase link` + `db push`, turn off sign-up, create the 4 users (Authentication → Add user), `npm run dev`, deploy (push to GitHub → import in Vercel → set the two `NEXT_PUBLIC_*` vars → set Supabase Auth "Site URL" to the Vercel URL), and install on the phone (Android Chrome: menu → "Instalar app"; iPhone Safari: Compartilhar → "Adicionar à Tela de Início"). Note that free Supabase projects pause after 7 days without use and are reactivated in the dashboard.
- [ ] **Step 3: Verify:** `npm run build` passes, and `npm start` + Chrome DevTools → Application → Manifest shows no installability errors.
- [ ] **Step 4: Commit** `git commit -m "feat: installable PWA and setup docs"`
- [ ] **Step 5: Human step:** deploy to Vercel per the README (needs the user's GitHub/Vercel accounts) and install on one phone and one PC.
