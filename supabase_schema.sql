-- =========================================================
-- SISTEMA DE ALMACÉN - TERMINAL 1 AEROPUERTO MEXICALI
-- Esquema de base de datos para Supabase
-- =========================================================
-- Copia y pega TODO este contenido en el "SQL Editor" de Supabase
-- y da clic en "Run" (instrucciones completas en el manual).

create table if not exists materiales (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  unidad text not null,
  cantidad numeric not null default 0,
  stock_minimo numeric,
  creado_en timestamptz not null default now()
);

create table if not exists movimientos (
  id uuid primary key default gen_random_uuid(),
  material_id uuid references materiales(id),
  material_nombre text not null,
  tipo text not null check (tipo in ('ENTRADA', 'SALIDA')),
  cantidad numeric not null,
  unidad text not null,
  nota text,
  creado_en timestamptz not null default now()
);

alter table materiales enable row level security;
alter table movimientos enable row level security;

-- Acceso libre (sin login) de lectura y escritura, según lo solicitado.
create policy "Acceso publico lectura materiales" on materiales
  for select using (true);
create policy "Acceso publico escritura materiales" on materiales
  for insert with check (true);
create policy "Acceso publico actualizacion materiales" on materiales
  for update using (true);

create policy "Acceso publico lectura movimientos" on movimientos
  for select using (true);
create policy "Acceso publico escritura movimientos" on movimientos
  for insert with check (true);

-- Habilitar tiempo real para que varios usuarios vean cambios al instante
alter publication supabase_realtime add table materiales;
alter publication supabase_realtime add table movimientos;
