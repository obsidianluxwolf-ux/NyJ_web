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
  categoria text not null check (categoria in ('Dormitorio', 'Comedor', 'Sala', 'Oficina', 'Almacenamiento', 'Otros', 'Puertas y Ventanas', 'Cocina')),
  nombre text not null,
  descripcion_corta text not null,
  madera text not null check (madera in ('Cedro', 'Tornillo', 'Muena')),
  color text not null,
  fotos jsonb not null check (public.is_mueble_photo_array(fotos)),
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.muebles drop constraint if exists muebles_categoria_check;
alter table public.muebles
  add constraint muebles_categoria_check
  check (categoria in ('Dormitorio', 'Comedor', 'Sala', 'Oficina', 'Almacenamiento', 'Otros', 'Puertas y Ventanas', 'Cocina'));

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

create table if not exists public.configuracion_taller (
  id integer primary key check (id = 1),
  business_name text not null default 'Carpintería NyJ',
  tagline text not null default 'Fabricantes de mobiliario a medida',
  navbar_subtitle text not null default 'Tingo María · Madera Maciza',
  address text not null default 'Jirón Varsovia, Tingo María, Provincia de Leoncio Prado, Huánuco, Perú',
  short_address text not null default 'Jirón Varsovia, Tingo María, Huánuco',
  phone_display text not null default '+51 984 765 444',
  whatsapp_number text not null default '51984765444',
  schedule text not null default 'Lunes a Sábado hasta las 18:00 hrs.',
  maps_query text not null default '-9.288312,-75.988471',
  default_whatsapp_message text not null default 'Hola Carpintería NyJ, me gustaría solicitar una cotización para un mueble de madera maciza a medida.',
  updated_at timestamptz not null default now()
);

insert into public.configuracion_taller (
  id,
  business_name,
  tagline,
  navbar_subtitle,
  address,
  short_address,
  phone_display,
  whatsapp_number,
  schedule,
  maps_query,
  default_whatsapp_message
)
values (
  1,
  'Carpintería NyJ',
  'Fabricantes de mobiliario a medida',
  'Tingo María · Madera Maciza',
  'Jirón Varsovia, Tingo María, Provincia de Leoncio Prado, Huánuco, Perú',
  'Jirón Varsovia, Tingo María, Huánuco',
  '+51 984 765 444',
  '51984765444',
  'Lunes a Sábado hasta las 18:00 hrs.',
  '-9.288312,-75.988471',
  'Hola Carpintería NyJ, me gustaría solicitar una cotización para un mueble de madera maciza a medida.'
)
on conflict (id) do nothing;

create or replace function public.set_configuracion_taller_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists configuracion_taller_updated_at on public.configuracion_taller;
create trigger configuracion_taller_updated_at
before update on public.configuracion_taller
for each row execute function public.set_configuracion_taller_updated_at();

alter table public.configuracion_taller enable row level security;

drop policy if exists "Configuración del taller es pública" on public.configuracion_taller;
create policy "Configuración del taller es pública"
  on public.configuracion_taller
  for select
  to anon, authenticated
  using (id = 1);

drop policy if exists "Usuarios autenticados gestionan la configuración" on public.configuracion_taller;
create policy "Usuarios autenticados gestionan la configuración"
  on public.configuracion_taller
  for all
  to authenticated
  using (id = 1)
  with check (id = 1);

grant select on public.configuracion_taller to anon, authenticated;
grant insert, update, delete on public.configuracion_taller to authenticated;
