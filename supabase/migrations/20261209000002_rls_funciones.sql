-- RLS, funciones de apoyo, Storage y Realtime.

-- Helpers de membresía (security definer para no recursar en RLS de miembros).
create or replace function public.mi_barberia_id()
returns uuid
language sql stable security definer set search_path = ''
as $$
  select m.barberia_id from public.miembros m where m.user_id = auth.uid() limit 1
$$;

create or replace function public.es_dueno()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.miembros m where m.user_id = auth.uid() and m.rol = 'dueno'
  )
$$;

revoke all on function public.mi_barberia_id() from public, anon;
revoke all on function public.es_dueno() from public, anon;
grant execute on function public.mi_barberia_id() to authenticated;
grant execute on function public.es_dueno() to authenticated;

-- Activar RLS en todas las tablas --------------------------------------------
alter table public.barberias enable row level security;
alter table public.miembros enable row level security;
alter table public.barberos enable row level security;
alter table public.servicios enable row level security;
alter table public.horarios enable row level security;
alter table public.bloqueos enable row level security;
alter table public.clientes enable row level security;
alter table public.citas enable row level security;
alter table public.cortes enable row level security;
alter table public.etiquetas_rapidas enable row level security;
alter table public.otp_codigos enable row level security;
alter table public.magic_tokens enable row level security;
alter table public.mensajes enable row level security;
alter table public.rate_eventos enable row level security;

-- Tablas exclusivas del servidor: sin políticas y sin privilegios para anon/authenticated.
revoke all on public.otp_codigos, public.magic_tokens, public.mensajes, public.rate_eventos
  from anon, authenticated;

-- El cliente final nunca usa Supabase directo: anon no lee nada.
revoke all on all tables in schema public from anon;

-- barberias
create policy barberias_select on public.barberias for select to authenticated
  using (id = public.mi_barberia_id());
create policy barberias_update on public.barberias for update to authenticated
  using (id = public.mi_barberia_id() and public.es_dueno())
  with check (id = public.mi_barberia_id() and public.es_dueno());

-- miembros
create policy miembros_select on public.miembros for select to authenticated
  using (barberia_id = public.mi_barberia_id());
create policy miembros_write on public.miembros for all to authenticated
  using (barberia_id = public.mi_barberia_id() and public.es_dueno())
  with check (barberia_id = public.mi_barberia_id() and public.es_dueno());

-- Configuración: todos los miembros leen, solo el dueño edita.
do $$
declare t text;
begin
  foreach t in array array['barberos', 'servicios', 'horarios', 'etiquetas_rapidas'] loop
    execute format(
      'create policy %1$s_select on public.%1$s for select to authenticated using (barberia_id = public.mi_barberia_id())', t);
    execute format(
      'create policy %1$s_write on public.%1$s for all to authenticated using (barberia_id = public.mi_barberia_id() and public.es_dueno()) with check (barberia_id = public.mi_barberia_id() and public.es_dueno())', t);
  end loop;
end $$;

-- Operación diaria: todos los miembros leen y escriben; solo el dueño borra.
do $$
declare t text;
begin
  foreach t in array array['bloqueos', 'clientes', 'citas', 'cortes'] loop
    execute format(
      'create policy %1$s_select on public.%1$s for select to authenticated using (barberia_id = public.mi_barberia_id())', t);
    execute format(
      'create policy %1$s_insert on public.%1$s for insert to authenticated with check (barberia_id = public.mi_barberia_id())', t);
    execute format(
      'create policy %1$s_update on public.%1$s for update to authenticated using (barberia_id = public.mi_barberia_id()) with check (barberia_id = public.mi_barberia_id())', t);
    execute format(
      'create policy %1$s_delete on public.%1$s for delete to authenticated using (barberia_id = public.mi_barberia_id() and public.es_dueno())', t);
  end loop;
end $$;

-- Los barberos pueden borrar sus bloqueos (no solo el dueño).
create policy bloqueos_delete_miembro on public.bloqueos for delete to authenticated
  using (barberia_id = public.mi_barberia_id());

-- Reservas web: valida el límite de citas futuras con el cliente bloqueado y
-- deja que la restricción de exclusión resuelva la carrera por el horario.
create or replace function public.reservar_cita(
  p_barberia_id uuid,
  p_cliente_id uuid,
  p_barbero_id uuid,
  p_servicio_id uuid,
  p_inicio timestamptz,
  p_fin timestamptz,
  p_precio_centavos integer,
  p_origen public.origen_cita default 'web',
  p_max_activas integer default 2,
  p_excluir_cita uuid default null
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_activas integer;
  v_id uuid;
begin
  perform 1 from public.clientes
    where id = p_cliente_id and barberia_id = p_barberia_id
    for update;
  if not found then
    raise exception 'CLIENTE_INVALIDO';
  end if;

  if p_max_activas is not null then
    select count(*) into v_activas from public.citas
      where barberia_id = p_barberia_id
        and cliente_id = p_cliente_id
        and estado in ('pendiente', 'confirmada', 'en_curso')
        and upper(rango) > now()
        and (p_excluir_cita is null or id <> p_excluir_cita);
    if v_activas >= p_max_activas then
      raise exception 'LIMITE_CITAS';
    end if;
  end if;

  insert into public.citas (barberia_id, cliente_id, barbero_id, servicio_id, rango, estado, origen, precio_centavos)
  values (p_barberia_id, p_cliente_id, p_barbero_id, p_servicio_id,
          tstzrange(p_inicio, p_fin, '[)'), 'confirmada', p_origen, p_precio_centavos)
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.reservar_cita from public, anon, authenticated;

-- Rate limit atómico: true si el evento cabe en la ventana (y lo registra).
create or replace function public.rate_limit_consumir(p_clave text, p_max integer, p_ventana_seg integer)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare v_conteo integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_clave));
  select count(*) into v_conteo from public.rate_eventos
    where clave = p_clave and creado_en > now() - make_interval(secs => p_ventana_seg);
  if v_conteo >= p_max then
    return false;
  end if;
  insert into public.rate_eventos (clave) values (p_clave);
  return true;
end;
$$;
revoke all on function public.rate_limit_consumir from public, anon, authenticated;

-- Storage ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('cortes', 'cortes', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('publico', 'publico', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Ruta: barberia_id/cliente_id/corte_id/{frente|lado}.jpg
create policy cortes_select on storage.objects for select to authenticated
  using (bucket_id = 'cortes' and (storage.foldername(name))[1] = public.mi_barberia_id()::text);
create policy cortes_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'cortes' and (storage.foldername(name))[1] = public.mi_barberia_id()::text);
create policy cortes_update on storage.objects for update to authenticated
  using (bucket_id = 'cortes' and (storage.foldername(name))[1] = public.mi_barberia_id()::text);
create policy cortes_delete on storage.objects for delete to authenticated
  using (bucket_id = 'cortes' and (storage.foldername(name))[1] = public.mi_barberia_id()::text);

-- Público (logos, fotos de barberos): lectura libre, escritura solo del dueño en su carpeta.
create policy publico_write on storage.objects for insert to authenticated
  with check (bucket_id = 'publico' and public.es_dueno()
              and (storage.foldername(name))[1] = public.mi_barberia_id()::text);
create policy publico_update on storage.objects for update to authenticated
  using (bucket_id = 'publico' and public.es_dueno()
         and (storage.foldername(name))[1] = public.mi_barberia_id()::text);

-- Realtime para la agenda ------------------------------------------------------
alter publication supabase_realtime add table public.citas;
