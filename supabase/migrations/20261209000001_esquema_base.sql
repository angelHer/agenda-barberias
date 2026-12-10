-- Esquema base: multi-barbería, agenda, clientes, cortes, identidad del cliente y bitácora.
create extension if not exists btree_gist with schema extensions;
create extension if not exists pgcrypto with schema extensions;

-- Enums -----------------------------------------------------------------------
create type public.rol_miembro as enum ('dueno', 'barbero');
create type public.estado_cita as enum ('pendiente', 'confirmada', 'en_curso', 'atendida', 'no_asistio', 'cancelada');
create type public.origen_cita as enum ('web', 'manual');

-- Barberías -------------------------------------------------------------------
create table public.barberias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$'),
  direccion text,
  telefono text,
  logo_url text,
  zona_horaria text not null default 'America/Mexico_City',
  anticipacion_min_minutos integer not null default 60 check (anticipacion_min_minutos >= 0),
  ventana_max_dias integer not null default 14 check (ventana_max_dias between 1 and 60),
  cancelacion_limite_horas integer not null default 2 check (cancelacion_limite_horas >= 0),
  creado_en timestamptz not null default now()
);

create table public.barberos (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 60),
  foto_url text,
  activo boolean not null default true,
  orden integer not null default 0
);
create index barberos_barberia_idx on public.barberos (barberia_id, orden);

create table public.miembros (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  rol public.rol_miembro not null,
  barbero_id uuid references public.barberos(id) on delete set null,
  email text
);
create index miembros_barberia_idx on public.miembros (barberia_id);

create table public.servicios (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 60),
  duracion_min integer not null check (duracion_min between 5 and 480),
  precio_centavos integer not null check (precio_centavos >= 0),
  activo boolean not null default true,
  orden integer not null default 0
);
create index servicios_barberia_idx on public.servicios (barberia_id, orden);

-- Horario semanal. barbero_id null = horario de la barbería; con barbero lo restringe.
create table public.horarios (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  barbero_id uuid references public.barberos(id) on delete cascade,
  dia_semana smallint not null check (dia_semana between 0 and 6),
  abre time not null,
  cierra time not null,
  check (cierra > abre)
);
create index horarios_barberia_idx on public.horarios (barberia_id, barbero_id, dia_semana);

-- Bloqueos. barbero_id null = toda la barbería (por ejemplo, un día festivo).
create table public.bloqueos (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  barbero_id uuid references public.barberos(id) on delete cascade,
  rango tstzrange not null check (not isempty(rango)),
  motivo text not null default 'Bloqueo'
);
create index bloqueos_rango_idx on public.bloqueos using gist (barberia_id, barbero_id, rango);

-- Clientes --------------------------------------------------------------------
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 80),
  telefono_e164 text not null check (telefono_e164 ~ '^\+52[0-9]{10}$'),
  nota_fija text,
  consentimiento_wa_en timestamptz,
  consentimiento_version text,
  creado_en timestamptz not null default now(),
  unique (barberia_id, telefono_e164)
);

-- Citas -----------------------------------------------------------------------
create table public.citas (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  barbero_id uuid not null references public.barberos(id) on delete restrict,
  servicio_id uuid not null references public.servicios(id) on delete restrict,
  rango tstzrange not null check (not isempty(rango)),
  estado public.estado_cita not null default 'confirmada',
  origen public.origen_cita not null default 'web',
  precio_centavos integer not null check (precio_centavos >= 0),
  recordatorio_enviado_en timestamptz,
  creado_en timestamptz not null default now(),
  cancelada_en timestamptz,
  cancelada_por text check (cancelada_por in ('cliente', 'barberia')),
  constraint citas_sin_traslape exclude using gist (
    barbero_id with =,
    rango with &&
  ) where (estado not in ('cancelada', 'no_asistio'))
);
create index citas_agenda_idx on public.citas using gist (barberia_id, barbero_id, rango);
create index citas_cliente_idx on public.citas (barberia_id, cliente_id);

-- Cortes (cierre de cita) -----------------------------------------------------
create table public.cortes (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  cita_id uuid not null unique references public.citas(id) on delete cascade,
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  barbero_id uuid not null references public.barberos(id) on delete restrict,
  etiquetas text[] not null default '{}',
  nota text,
  nota_visible_cliente boolean not null default true,
  fotos jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now()
);
create index cortes_cliente_idx on public.cortes (barberia_id, cliente_id, creado_en desc);

create table public.etiquetas_rapidas (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 40),
  orden integer not null default 0
);

-- Identidad del cliente y bitácora (solo service role) ------------------------
create table public.otp_codigos (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  telefono_e164 text not null,
  codigo_hash text not null,
  vence_en timestamptz not null,
  intentos integer not null default 0,
  usado_en timestamptz,
  creado_en timestamptz not null default now()
);
create index otp_codigos_tel_idx on public.otp_codigos (barberia_id, telefono_e164, creado_en desc);

create table public.magic_tokens (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  cita_id uuid references public.citas(id) on delete set null,
  token_hash text not null unique,
  vence_en timestamptz not null,
  usado_en timestamptz,
  creado_en timestamptz not null default now()
);

create table public.mensajes (
  id uuid primary key default gen_random_uuid(),
  barberia_id uuid not null references public.barberias(id) on delete cascade,
  cliente_id uuid references public.clientes(id) on delete set null,
  cita_id uuid references public.citas(id) on delete set null,
  tipo text not null,
  estado text not null,
  wa_message_id text,
  error text,
  creado_en timestamptz not null default now()
);
create index mensajes_barberia_idx on public.mensajes (barberia_id, creado_en desc);

-- Eventos para rate limiting (por IP y por teléfono).
create table public.rate_eventos (
  id bigint generated always as identity primary key,
  clave text not null,
  creado_en timestamptz not null default now()
);
create index rate_eventos_clave_idx on public.rate_eventos (clave, creado_en desc);
