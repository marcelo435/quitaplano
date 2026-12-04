-- Parcelamento já em andamento: em qual parcela ele estava quando foi lançado.
-- A parcela `parcela_inicial` cai no mês da data informada; as anteriores ficam nos meses de antes.

alter table gastos
  add column parcela_inicial smallint not null default 1,
  add constraint gastos_parcela_inicial_check check (parcela_inicial between 1 and num_parcelas);

-- salvar_gasto ganha p_parcela_inicial (opcional, padrão 1).
drop function salvar_gasto(uuid, text, bigint, date, text, uuid, uuid, int, jsonb, uuid);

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
  p_categoria_id uuid default null,
  p_parcela_inicial int default 1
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
    insert into gastos (descricao, valor_centavos, data_compra, foto_path, tipo_id, categoria_id, cartao_id, num_parcelas, parcela_inicial)
    values (coalesce(p_descricao, ''), p_valor_centavos, p_data_compra, p_foto_path, p_tipo_id, p_categoria_id, p_cartao_id, p_num_parcelas, p_parcela_inicial)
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
      or v_atual.num_parcelas <> p_num_parcelas
      or v_atual.parcela_inicial <> p_parcela_inicial) then
      raise exception 'gasto encerrado';
    end if;
    if p_parcelas is null and (
         v_atual.valor_centavos <> p_valor_centavos
      or v_atual.data_compra <> p_data_compra
      or v_atual.cartao_id is distinct from p_cartao_id
      or v_atual.num_parcelas <> p_num_parcelas
      or v_atual.parcela_inicial <> p_parcela_inicial) then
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
      num_parcelas = p_num_parcelas,
      parcela_inicial = p_parcela_inicial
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

revoke execute on function salvar_gasto(uuid, text, bigint, date, text, uuid, uuid, int, jsonb, uuid, int) from public, anon;
grant execute on function salvar_gasto(uuid, text, bigint, date, text, uuid, uuid, int, jsonb, uuid, int) to authenticated;
