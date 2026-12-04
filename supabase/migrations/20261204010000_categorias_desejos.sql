-- Categorias dentro de cada tipo e a lista "Coisas que quero" (desejos).

create table categorias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tipo_id uuid not null,
  nome text not null check (length(trim(nome)) > 0),
  created_at timestamptz not null default now(),
  unique (id, user_id),
  unique (id, tipo_id, user_id),
  unique (tipo_id, nome),
  foreign key (tipo_id, user_id) references tipos (id, user_id) on delete cascade
);

-- A categoria do gasto precisa ser do mesmo tipo e do mesmo usuário.
alter table gastos
  add column categoria_id uuid,
  add foreign key (categoria_id, tipo_id, user_id)
    references categorias (id, tipo_id, user_id) on delete set null (categoria_id);
create index gastos_categoria_idx on gastos (categoria_id);

create table desejos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nome text not null check (length(trim(nome)) > 0),
  preco_centavos bigint not null check (preco_centavos > 0),
  guardado_centavos bigint not null default 0 check (guardado_centavos >= 0),
  foto_path text,
  tipo_id uuid,
  categoria_id uuid,
  comprado_em date,
  created_at timestamptz not null default now(),
  foreign key (tipo_id, user_id) references tipos (id, user_id) on delete set null (tipo_id),
  foreign key (categoria_id, tipo_id, user_id)
    references categorias (id, tipo_id, user_id) on delete set null (categoria_id)
);
create index desejos_user_idx on desejos (user_id);

alter table categorias enable row level security;
alter table desejos enable row level security;

create policy dono on categorias for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy dono on desejos for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- salvar_gasto ganha p_categoria_id (opcional). A assinatura antiga sai para não haver ambiguidade.
drop function salvar_gasto(uuid, text, bigint, date, text, uuid, uuid, int, jsonb);

create function salvar_gasto(
  p_id uuid,
  p_descricao text,
  p_valor_centavos bigint,
  p_data_compra date,
  p_foto_path text,
  p_tipo_id uuid,
  p_cartao_id uuid,
  p_num_parcelas int,
  p_parcelas jsonb,
  p_categoria_id uuid default null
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
    insert into gastos (descricao, valor_centavos, data_compra, foto_path, tipo_id, categoria_id, cartao_id, num_parcelas)
    values (coalesce(p_descricao, ''), p_valor_centavos, p_data_compra, p_foto_path, p_tipo_id, p_categoria_id, p_cartao_id, p_num_parcelas)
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
      categoria_id = p_categoria_id,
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

revoke execute on function salvar_gasto(uuid, text, bigint, date, text, uuid, uuid, int, jsonb, uuid) from public, anon;
grant execute on function salvar_gasto(uuid, text, bigint, date, text, uuid, uuid, int, jsonb, uuid) to authenticated;
