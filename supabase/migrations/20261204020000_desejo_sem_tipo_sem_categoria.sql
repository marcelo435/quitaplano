-- Desejo sem tipo não pode manter categoria. Ao excluir um tipo, o banco limpa tipo_id do desejo antes
-- de apagar as categorias, e aí o "set null" da categoria já não encontra o desejo.
create function desejo_limpa_categoria() returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.tipo_id is null then
    new.categoria_id := null;
  end if;
  return new;
end;
$$;

create trigger desejo_limpa_categoria
  before insert or update on desejos
  for each row execute function desejo_limpa_categoria();
