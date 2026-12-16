export type Barberia = {
  id: string;
  nombre: string;
  slug: string;
  direccion: string | null;
  telefono: string | null;
  logo_url: string | null;
  zona_horaria: string;
  anticipacion_min_minutos: number;
  ventana_max_dias: number;
  cancelacion_limite_horas: number;
  privacidad_responsable: string | null;
  privacidad_domicilio: string | null;
  privacidad_contacto: string | null;
};

export type Servicio = {
  id: string;
  nombre: string;
  duracion_min: number;
  precio_centavos: number;
  activo: boolean;
  orden: number;
};

export type Barbero = { id: string; nombre: string; foto_url: string | null; activo: boolean; orden: number };

export type HorarioFila = { id: string; barbero_id: string | null; dia_semana: number; abre: string; cierra: string };

export type EstadoCita = "pendiente" | "confirmada" | "en_curso" | "atendida" | "no_asistio" | "cancelada";

export type CitaFila = {
  id: string;
  barberia_id: string;
  cliente_id: string;
  barbero_id: string;
  servicio_id: string;
  rango: string;
  estado: EstadoCita;
  origen: "web" | "manual";
  precio_centavos: number;
  creado_en: string;
};

export const ESTADOS_ACTIVOS: EstadoCita[] = ["pendiente", "confirmada", "en_curso"];
export const COLUMNAS_BARBERIA =
  "id,nombre,slug,direccion,telefono,logo_url,zona_horaria,anticipacion_min_minutos,ventana_max_dias,cancelacion_limite_horas,privacidad_responsable,privacidad_domicilio,privacidad_contacto";
