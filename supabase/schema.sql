create extension if not exists pgcrypto;

create or replace function public.is_mueble_photo_array(value jsonb)
returns boolean
language sql
immutable
as $$
  select
    jsonb_typeof(value) = 'array'
    and jsonb_array_length(value) between 1 and 3
    and not exists (
      select 1
      from jsonb_array_elements(value) as element
      where jsonb_typeof(element) <> 'string'
    );
$$;

create table if not exists public.muebles (
  id uuid primary key default gen_random_uuid(),
  categoria text not null check (categoria in ('Dormitorio', 'Comedor', 'Sala', 'Oficina', 'Almacenamiento')),
  nombre text not null,
  descripcion_corta text not null,
  madera text not null check (madera in ('Cedro', 'Tornillo', 'Muena')),
  color text not null,
  fotos jsonb not null check (public.is_mueble_photo_array(fotos)),
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists muebles_created_at_idx on public.muebles (created_at desc);
create index if not exists muebles_activo_created_at_idx
  on public.muebles (created_at desc)
  where activo = true;

alter table public.muebles enable row level security;

drop policy if exists "Muebles activos son públicos" on public.muebles;
create policy "Muebles activos son públicos"
  on public.muebles
  for select
  to anon, authenticated
  using (activo = true);

drop policy if exists "Usuarios autenticados pueden insertar muebles" on public.muebles;
create policy "Usuarios autenticados pueden insertar muebles"
  on public.muebles
  for insert
  to authenticated
  with check (true);

drop policy if exists "Usuarios autenticados pueden editar muebles" on public.muebles;
create policy "Usuarios autenticados pueden editar muebles"
  on public.muebles
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Usuarios autenticados pueden borrar muebles" on public.muebles;
create policy "Usuarios autenticados pueden borrar muebles"
  on public.muebles
  for delete
  to authenticated
  using (true);

grant select on public.muebles to anon, authenticated;
grant insert, update, delete on public.muebles to authenticated;
