-- Each barbershop is the data controller ("responsable") named in its own privacy notice.
alter table public.barberias
  add column privacidad_responsable text check (char_length(privacidad_responsable) <= 120),
  add column privacidad_domicilio text check (char_length(privacidad_domicilio) <= 200),
  add column privacidad_contacto text check (char_length(privacidad_contacto) <= 120);
