-- Datos de ejemplo: "Barbería Demo" (slug demo).
-- Usuarios: dueno@demo.mx y luis@demo.mx, contraseña demo1234 (también entran con magic link).
do $$
declare
  v_barberia uuid := '00000000-0000-4000-a000-000000000001';
  v_luis uuid := '00000000-0000-4000-b000-000000000001';
  v_tono uuid := '00000000-0000-4000-b000-000000000002';
  v_memo uuid := '00000000-0000-4000-b000-000000000003';
  v_barberos uuid[];
  v_user_dueno uuid := '00000000-0000-4000-c000-000000000001';
  v_user_luis uuid := '00000000-0000-4000-c000-000000000002';
  v_servicios uuid[] := array[
    '00000000-0000-4000-d000-000000000001'::uuid,
    '00000000-0000-4000-d000-000000000002'::uuid,
    '00000000-0000-4000-d000-000000000003'::uuid,
    '00000000-0000-4000-d000-000000000004'::uuid,
    '00000000-0000-4000-d000-000000000005'::uuid
  ];
  v_duraciones int[] := array[40, 45, 30, 60, 30];
  v_precios int[] := array[18000, 22000, 12000, 28000, 15000];
  v_nombres text[] := array[
    'Carlos Méndez', 'Jorge Ramírez', 'Miguel Ángel Torres', 'Ricardo Flores', 'Alejandro Cruz',
    'Fernando Gómez', 'Daniel Herrera', 'Eduardo Vargas', 'Roberto Castillo', 'Andrés Morales',
    'Javier Ortiz', 'Sergio Reyes', 'Óscar Jiménez', 'Raúl Navarro', 'Iván Delgado'
  ];
  v_notas text[] := array[
    'Degradado bajo, 1 arriba con tijera. Le gusta la nuca recta.',
    'Máquina #2 a los lados, arriba solo despuntar.',
    'Barba perfilada sin navaja, piel sensible.',
    'Degradado medio, raya marcada del lado izquierdo.',
    'Tijera completa, deja volumen arriba.'
  ];
  v_etiquetas text[] := array[
    'Degradado bajo|Tijera arriba',
    'Máquina #2|Tijera arriba',
    'Barba perfilada|Sin navaja',
    'Degradado medio|Máquina #1',
    'Tijera arriba|Barba perfilada'
  ];
  v_hoy date := (now() at time zone 'America/Mexico_City')::date;
  v_cliente uuid;
  v_cita uuid;
  v_dia date;
  v_inicio timestamptz;
  v_srv int;
  v_barbero uuid;
  i int;
  k int;
begin
  v_barberos := array[v_luis, v_tono, v_memo];

  insert into public.barberias (id, nombre, slug, direccion, telefono, anticipacion_min_minutos, ventana_max_dias, cancelacion_limite_horas,
    privacidad_responsable, privacidad_domicilio, privacidad_contacto)
  values (v_barberia, 'Barbería Demo', 'demo', 'Av. Juárez 123, Centro, Pachuca', '+527710000000', 60, 14, 2,
    'Memo Hernández', 'Av. Juárez 123, Centro, Pachuca, Hgo.', 'privacidad@demo.mx');

  insert into public.barberos (id, barberia_id, nombre, orden) values
    (v_luis, v_barberia, 'Luis', 1),
    (v_tono, v_barberia, 'Toño', 2),
    (v_memo, v_barberia, 'Memo', 3);

  for i in 1..5 loop
    insert into public.servicios (id, barberia_id, nombre, duracion_min, precio_centavos, orden)
    values (v_servicios[i], v_barberia,
            (array['Corte de cabello', 'Degradado (fade)', 'Arreglo de barba', 'Corte + barba', 'Corte infantil'])[i],
            v_duraciones[i], v_precios[i], i);
  end loop;

  -- Martes a domingo 10:00–20:00; lunes cerrado.
  for i in 0..6 loop
    if i <> 1 then
      insert into public.horarios (barberia_id, dia_semana, abre, cierra) values (v_barberia, i, '10:00', '20:00');
    end if;
  end loop;
  -- Memo entra a las 12:00 entre semana.
  for i in 2..5 loop
    insert into public.horarios (barberia_id, barbero_id, dia_semana, abre, cierra) values (v_barberia, v_memo, i, '12:00', '20:00');
  end loop;

  insert into public.etiquetas_rapidas (barberia_id, texto, orden) values
    (v_barberia, 'Degradado bajo', 1), (v_barberia, 'Degradado medio', 2), (v_barberia, 'Máquina #1', 3),
    (v_barberia, 'Máquina #2', 4), (v_barberia, 'Tijera arriba', 5), (v_barberia, 'Barba perfilada', 6),
    (v_barberia, 'Sin navaja', 7);

  -- Usuarios de Supabase Auth.
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change_token_new, email_change)
  values
    ('00000000-0000-0000-0000-000000000000', v_user_dueno, 'authenticated', 'authenticated', 'dueno@demo.mx',
     extensions.crypt('demo1234', extensions.gen_salt('bf')), now(),
     '{"provider":"email","providers":["email"]}', '{"nombre":"Dueño Demo"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', v_user_luis, 'authenticated', 'authenticated', 'luis@demo.mx',
     extensions.crypt('demo1234', extensions.gen_salt('bf')), now(),
     '{"provider":"email","providers":["email"]}', '{"nombre":"Luis"}', now(), now(), '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values
    (gen_random_uuid(), v_user_dueno, v_user_dueno::text,
     jsonb_build_object('sub', v_user_dueno::text, 'email', 'dueno@demo.mx', 'email_verified', true), 'email', now(), now(), now()),
    (gen_random_uuid(), v_user_luis, v_user_luis::text,
     jsonb_build_object('sub', v_user_luis::text, 'email', 'luis@demo.mx', 'email_verified', true), 'email', now(), now(), now());

  insert into public.miembros (barberia_id, user_id, rol, barbero_id, email) values
    (v_barberia, v_user_dueno, 'dueno', null, 'dueno@demo.mx'),
    (v_barberia, v_user_luis, 'barbero', v_luis, 'luis@demo.mx');

  -- 15 clientes con historial.
  for i in 1..15 loop
    insert into public.clientes (barberia_id, nombre, telefono_e164, nota_fija, consentimiento_wa_en, consentimiento_version, creado_en)
    values (v_barberia, v_nombres[i], '+52771000' || lpad(i::text, 4, '0'),
            case when i % 4 = 0 then 'Alérgico a la loción con alcohol.' when i % 5 = 0 then 'Prefiere que no le platiquen mucho.' end,
            now() - interval '200 days', '2026-01', now() - make_interval(days => 120 + i * 7))
    returning id into v_cliente;

    v_barbero := v_barberos[1 + (i % 3)];
    for k in 1..(2 + i % 3) loop
      v_dia := v_hoy - (k * 21 + i);
      if extract(dow from v_dia) = 1 then
        v_dia := v_dia + 1;
      end if;
      v_srv := 1 + ((i + k) % 5);
      v_inicio := (v_dia + time '12:00') at time zone 'America/Mexico_City';
      insert into public.citas (barberia_id, cliente_id, barbero_id, servicio_id, rango, estado, origen, precio_centavos, creado_en)
      values (v_barberia, v_cliente, v_barbero, v_servicios[v_srv],
              tstzrange(v_inicio, v_inicio + make_interval(mins => v_duraciones[v_srv]), '[)'),
              case when i = 7 and k <= 3 then 'no_asistio' else 'atendida' end::public.estado_cita,
              'web', v_precios[v_srv], v_inicio - interval '3 days')
      returning id into v_cita;

      if not (i = 7 and k <= 3) then
        insert into public.cortes (barberia_id, cita_id, cliente_id, barbero_id, etiquetas, nota, fotos, creado_en)
        values (v_barberia, v_cita, v_cliente, v_barbero, string_to_array(v_etiquetas[1 + (i + k) % 5], '|'),
                v_notas[1 + (i + k) % 5],
                jsonb_build_object('frente', 'placeholder/corte-' || (1 + (i + k) % 4) || '.svg',
                                   'lado', 'placeholder/corte-' || (1 + (i + k + 1) % 4) || '.svg'),
                v_inicio + make_interval(mins => v_duraciones[v_srv]));
      end if;
    end loop;
  end loop;

  -- Citas de hoy: el estado depende de la hora a la que se corre el seed.
  for i in 0..7 loop
    select id into v_cliente from public.clientes where barberia_id = v_barberia order by creado_en limit 1 offset i;
    v_barbero := v_barberos[1 + (i % 3)];
    v_srv := 1 + (i % 5);
    v_inicio := (v_hoy + time '10:00' + make_interval(mins => (i / 3) * 90 + (i % 3) * 30 + (case when v_barbero = v_memo then 120 else 0 end)))
                at time zone 'America/Mexico_City';
    insert into public.citas (barberia_id, cliente_id, barbero_id, servicio_id, rango, estado, origen, precio_centavos)
    values (v_barberia, v_cliente, v_barbero, v_servicios[v_srv],
            tstzrange(v_inicio, v_inicio + make_interval(mins => v_duraciones[v_srv]), '[)'),
            case when v_inicio + make_interval(mins => v_duraciones[v_srv]) < now()
                 then (case when i = 4 then 'no_asistio' else 'atendida' end)
                 else 'confirmada' end::public.estado_cita,
            case when i % 3 = 2 then 'manual' else 'web' end::public.origen_cita, v_precios[v_srv])
    returning id into v_cita;
  end loop;

  -- Un cliente nuevo hoy por la tarde con Luis.
  insert into public.clientes (barberia_id, nombre, telefono_e164, consentimiento_wa_en, consentimiento_version)
  values (v_barberia, 'Pablo Ruiz', '+527710000099', now(), '2026-01')
  returning id into v_cliente;
  v_inicio := (v_hoy + time '17:30') at time zone 'America/Mexico_City';
  insert into public.citas (barberia_id, cliente_id, barbero_id, servicio_id, rango, estado, origen, precio_centavos)
  values (v_barberia, v_cliente, v_luis, v_servicios[2], tstzrange(v_inicio, v_inicio + interval '45 minutes', '[)'), 'confirmada', 'web', v_precios[2]);

  -- Comida de Luis hoy 14:00–15:00.
  insert into public.bloqueos (barberia_id, barbero_id, rango, motivo)
  values (v_barberia, v_luis,
          tstzrange((v_hoy + time '14:00') at time zone 'America/Mexico_City', (v_hoy + time '15:00') at time zone 'America/Mexico_City', '[)'),
          'Comida');

  -- Próximos días.
  for k in 1..5 loop
    v_dia := v_hoy + k;
    for i in 0..3 loop
      select id into v_cliente from public.clientes where barberia_id = v_barberia order by creado_en limit 1 offset (8 + ((k + i) % 7));
      v_barbero := v_barberos[1 + ((k + i) % 3)];
      v_srv := 1 + ((k + i) % 5);
      v_inicio := (v_dia + time '13:00' + make_interval(mins => i * 75)) at time zone 'America/Mexico_City';
      begin
        insert into public.citas (barberia_id, cliente_id, barbero_id, servicio_id, rango, estado, origen, precio_centavos)
        values (v_barberia, v_cliente, v_barbero, v_servicios[v_srv],
                tstzrange(v_inicio, v_inicio + make_interval(mins => v_duraciones[v_srv]), '[)'),
                case when i = 3 and k = 2 then 'cancelada' else 'confirmada' end::public.estado_cita, 'web', v_precios[v_srv]);
      exception when exclusion_violation then null;
      end;
    end loop;
  end loop;
end $$;
