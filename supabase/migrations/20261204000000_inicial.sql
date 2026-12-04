-- QuitaPlano: esquema inicial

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
  unique (id, user_id),
  foreign key (tipo_id, user_id) references tipos (id, user_id) on delete restrict,
  foreign key (cartao_id, user_id) references cartoes (id, user_id) on delete restrict
);

create table parcelas (
  id uuid primary key default gen_random_uuid(),
  gasto_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  numero smallint not null,
  valor_centavos bigint not null check (valor_centavos > 0),
  mes_referencia date not null check (extract(day from mes_referencia) = 1),
  unique (gasto_id, numero),
  foreign key (gasto_id, user_id) references gastos (id, user_id) on delete cascade
);

create index parcelas_user_mes_idx on parcelas (user_id, mes_referencia);
create index gastos_tipo_idx on gastos (tipo_id);
create index gastos_cartao_idx on gastos (cartao_id);

-- Row Level Security: cada usuário só acessa as próprias linhas
alter table tipos enable row level security;
alter table cartoes enable row level security;
alter table rendas enable row level security;
alter table gastos enable row level security;
alter table parcelas enable row level security;

create policy dono on tipos for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy dono on cartoes for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy dono on rendas for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy dono on gastos for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy dono on parcelas for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Storage: bucket privado, cada usuário na própria pasta {user_id}/
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', false)
  on conflict (id) do nothing;

create policy fotos_select on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fotos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fotos_update on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fotos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Salva gasto + parcelas de forma atômica.
-- p_parcelas: [{numero, valor_centavos, mes_referencia:'YYYY-MM-01'}] ou null (manter parcelas, só em edição).
create or replace function salvar_gasto(
  p_id uuid,
  p_descricao text,
  p_valor_centavos bigint,
  p_data_compra date,
  p_foto_path text,
  p_tipo_id uuid,
  p_cartao_id uuid,
  p_num_parcelas int,
  p_parcelas jsonb
) returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id uuid;
  v_atual gastos%rowtype;
  v_soma bigint;
begin
  if p_id is null then
    if p_parcelas is null then
      raise exception 'parcelas obrigatórias';
    end if;
    insert into gastos (descricao, valor_centavos, data_compra, foto_path, tipo_id, cartao_id, num_parcelas)
    values (coalesce(p_descricao, ''), p_valor_centavos, p_data_compra, p_foto_path, p_tipo_id, p_cartao_id, p_num_parcelas)
    returning id into v_id;
  else
    select * into v_atual from gastos where id = p_id for update;
    if not found then
      raise exception 'gasto não encontrado';
    end if;
    if v_atual.encerrado_na_parcela is not null and (
         p_parcelas is not null
      or v_atual.valor_centavos <> p_valor_centavos
      or v_atual.data_compra <> p_data_compra
      or v_atual.cartao_id is distinct from p_cartao_id
      or v_atual.num_parcelas <> p_num_parcelas) then
      raise exception 'gasto encerrado';
    end if;
    if p_parcelas is null and (
         v_atual.valor_centavos <> p_valor_centavos
      or v_atual.data_compra <> p_data_compra
      or v_atual.cartao_id is distinct from p_cartao_id
      or v_atual.num_parcelas <> p_num_parcelas) then
      raise exception 'parcelas obrigatórias';
    end if;
    update gastos set
      descricao = coalesce(p_descricao, ''),
      valor_centavos = p_valor_centavos,
      data_compra = p_data_compra,
      foto_path = p_foto_path,
      tipo_id = p_tipo_id,
      cartao_id = p_cartao_id,
      num_parcelas = p_num_parcelas
    where id = p_id;
    v_id := p_id;
    if p_parcelas is not null then
      delete from parcelas where gasto_id = v_id;
    end if;
  end if;

  if p_parcelas is not null then
    if jsonb_array_length(p_parcelas) <> p_num_parcelas then
      raise exception 'parcelas inconsistentes';
    end if;
    insert into parcelas (gasto_id, numero, valor_centavos, mes_referencia)
    select v_id, (e->>'numero')::smallint, (e->>'valor_centavos')::bigint, (e->>'mes_referencia')::date
    from jsonb_array_elements(p_parcelas) e;
    select sum(valor_centavos) into v_soma from parcelas where gasto_id = v_id;
    if v_soma <> p_valor_centavos then
      raise exception 'soma das parcelas difere do valor';
    end if;
  end if;

  return v_id;
end;
$$;

-- Encerra parcelamento a partir da parcela p_a_partir (devolução ou quitação antecipada).
create or replace function encerrar_parcelamento(
  p_gasto_id uuid,
  p_a_partir int,
  p_valor_quitacao_centavos bigint
) returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v gastos%rowtype;
  v_mes date;
begin
  select * into v from gastos where id = p_gasto_id for update;
  if not found then
    raise exception 'gasto não encontrado';
  end if;
  if v.num_parcelas < 2 then
    raise exception 'gasto não é parcelado';
  end if;
  if v.encerrado_na_parcela is not null then
    raise exception 'parcelamento já encerrado';
  end if;
  if p_a_partir is null or p_a_partir < 2 or p_a_partir > v.num_parcelas then
    raise exception 'parcela inválida';
  end if;
  if p_valor_quitacao_centavos is null or p_valor_quitacao_centavos < 0 then
    raise exception 'valor de quitação inválido';
  end if;

  select mes_referencia into v_mes from parcelas where gasto_id = p_gasto_id and numero = p_a_partir;
  if v_mes is null then
    raise exception 'parcela não encontrada';
  end if;

  delete from parcelas where gasto_id = p_gasto_id and numero >= p_a_partir;
  if p_valor_quitacao_centavos > 0 then
    insert into parcelas (gasto_id, numero, valor_centavos, mes_referencia)
    values (p_gasto_id, p_a_partir, p_valor_quitacao_centavos, v_mes);
  end if;
  update gastos set encerrado_na_parcela = p_a_partir where id = p_gasto_id;
end;
$$;

revoke execute on function salvar_gasto(uuid, text, bigint, date, text, uuid, uuid, int, jsonb) from public, anon;
revoke execute on function encerrar_parcelamento(uuid, int, bigint) from public, anon;
grant execute on function salvar_gasto(uuid, text, bigint, date, text, uuid, uuid, int, jsonb) to authenticated;
grant execute on function encerrar_parcelamento(uuid, int, bigint) to authenticated;
