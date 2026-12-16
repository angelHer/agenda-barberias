
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "barberias": {
                  Row: {
                    "anticipacion_min_minutos": number,"cancelacion_limite_horas": number,"creado_en": string,"direccion": string | null,"id": string,"logo_url": string | null,"nombre": string,"privacidad_contacto": string | null,"privacidad_domicilio": string | null,"privacidad_responsable": string | null,"slug": string,"telefono": string | null,"ventana_max_dias": number,"zona_horaria": string
                  }
                  ComputedFields: never
                  Insert: {
                    "anticipacion_min_minutos"?: number,"cancelacion_limite_horas"?: number,"creado_en"?: string,"direccion"?: string | null,"id"?: string,"logo_url"?: string | null,"nombre": string,"privacidad_contacto"?: string | null,"privacidad_domicilio"?: string | null,"privacidad_responsable"?: string | null,"slug": string,"telefono"?: string | null,"ventana_max_dias"?: number,"zona_horaria"?: string
                  }
                  Update: {
                    "anticipacion_min_minutos"?: number,"cancelacion_limite_horas"?: number,"creado_en"?: string,"direccion"?: string | null,"id"?: string,"logo_url"?: string | null,"nombre"?: string,"privacidad_contacto"?: string | null,"privacidad_domicilio"?: string | null,"privacidad_responsable"?: string | null,"slug"?: string,"telefono"?: string | null,"ventana_max_dias"?: number,"zona_horaria"?: string
                  }
                  Relationships: [
                    
                  ]
                },"barberos": {
                  Row: {
                    "activo": boolean,"barberia_id": string,"foto_url": string | null,"id": string,"nombre": string,"orden": number
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"barberia_id": string,"foto_url"?: string | null,"id"?: string,"nombre": string,"orden"?: number
                  }
                  Update: {
                    "activo"?: boolean,"barberia_id"?: string,"foto_url"?: string | null,"id"?: string,"nombre"?: string,"orden"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "barberos_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    }
                  ]
                },"bloqueos": {
                  Row: {
                    "barberia_id": string,"barbero_id": string | null,"id": string,"motivo": string,"rango": unknown
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"barbero_id"?: string | null,"id"?: string,"motivo"?: string,"rango": unknown
                  }
                  Update: {
                    "barberia_id"?: string,"barbero_id"?: string | null,"id"?: string,"motivo"?: string,"rango"?: unknown
                  }
                  Relationships: [
                    {
      foreignKeyName: "bloqueos_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bloqueos_barbero_id_fkey"
      columns: ["barbero_id"]
isOneToOne: false
      referencedRelation: "barberos"
      referencedColumns: ["id"]
    }
                  ]
                },"citas": {
                  Row: {
                    "barberia_id": string,"barbero_id": string,"cancelada_en": string | null,"cancelada_por": string | null,"cliente_confirmo_en": string | null,"cliente_id": string,"creado_en": string,"estado": Database["public"]['Enums']["estado_cita"],"id": string,"origen": Database["public"]['Enums']["origen_cita"],"precio_centavos": number,"rango": unknown,"recordatorio_enviado_en": string | null,"servicio_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"barbero_id": string,"cancelada_en"?: string | null,"cancelada_por"?: string | null,"cliente_confirmo_en"?: string | null,"cliente_id": string,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_cita"],"id"?: string,"origen"?: Database["public"]['Enums']["origen_cita"],"precio_centavos": number,"rango": unknown,"recordatorio_enviado_en"?: string | null,"servicio_id": string
                  }
                  Update: {
                    "barberia_id"?: string,"barbero_id"?: string,"cancelada_en"?: string | null,"cancelada_por"?: string | null,"cliente_confirmo_en"?: string | null,"cliente_id"?: string,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_cita"],"id"?: string,"origen"?: Database["public"]['Enums']["origen_cita"],"precio_centavos"?: number,"rango"?: unknown,"recordatorio_enviado_en"?: string | null,"servicio_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "citas_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "citas_barbero_id_fkey"
      columns: ["barbero_id"]
isOneToOne: false
      referencedRelation: "barberos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "citas_cliente_id_fkey"
      columns: ["cliente_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "citas_servicio_id_fkey"
      columns: ["servicio_id"]
isOneToOne: false
      referencedRelation: "servicios"
      referencedColumns: ["id"]
    }
                  ]
                },"clientes": {
                  Row: {
                    "barberia_id": string,"consentimiento_version": string | null,"consentimiento_wa_en": string | null,"creado_en": string,"id": string,"nombre": string,"nota_fija": string | null,"telefono_e164": string
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"consentimiento_version"?: string | null,"consentimiento_wa_en"?: string | null,"creado_en"?: string,"id"?: string,"nombre": string,"nota_fija"?: string | null,"telefono_e164": string
                  }
                  Update: {
                    "barberia_id"?: string,"consentimiento_version"?: string | null,"consentimiento_wa_en"?: string | null,"creado_en"?: string,"id"?: string,"nombre"?: string,"nota_fija"?: string | null,"telefono_e164"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "clientes_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    }
                  ]
                },"cortes": {
                  Row: {
                    "barberia_id": string,"barbero_id": string,"cita_id": string,"cliente_id": string,"creado_en": string,"etiquetas": (string)[],"fotos": NonNullable<Json>,"id": string,"nota": string | null,"nota_visible_cliente": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"barbero_id": string,"cita_id": string,"cliente_id": string,"creado_en"?: string,"etiquetas"?: (string)[],"fotos"?: NonNullable<Json>,"id"?: string,"nota"?: string | null,"nota_visible_cliente"?: boolean
                  }
                  Update: {
                    "barberia_id"?: string,"barbero_id"?: string,"cita_id"?: string,"cliente_id"?: string,"creado_en"?: string,"etiquetas"?: (string)[],"fotos"?: NonNullable<Json>,"id"?: string,"nota"?: string | null,"nota_visible_cliente"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "cortes_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cortes_barbero_id_fkey"
      columns: ["barbero_id"]
isOneToOne: false
      referencedRelation: "barberos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cortes_cita_id_fkey"
      columns: ["cita_id"]
isOneToOne: true
      referencedRelation: "citas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cortes_cliente_id_fkey"
      columns: ["cliente_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id"]
    }
                  ]
                },"etiquetas_rapidas": {
                  Row: {
                    "barberia_id": string,"id": string,"orden": number,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"id"?: string,"orden"?: number,"texto": string
                  }
                  Update: {
                    "barberia_id"?: string,"id"?: string,"orden"?: number,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "etiquetas_rapidas_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    }
                  ]
                },"horarios": {
                  Row: {
                    "abre": string,"barberia_id": string,"barbero_id": string | null,"cierra": string,"dia_semana": number,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "abre": string,"barberia_id": string,"barbero_id"?: string | null,"cierra": string,"dia_semana": number,"id"?: string
                  }
                  Update: {
                    "abre"?: string,"barberia_id"?: string,"barbero_id"?: string | null,"cierra"?: string,"dia_semana"?: number,"id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "horarios_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "horarios_barbero_id_fkey"
      columns: ["barbero_id"]
isOneToOne: false
      referencedRelation: "barberos"
      referencedColumns: ["id"]
    }
                  ]
                },"magic_tokens": {
                  Row: {
                    "barberia_id": string,"cita_id": string | null,"cliente_id": string,"creado_en": string,"id": string,"token_hash": string,"usado_en": string | null,"vence_en": string
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"cita_id"?: string | null,"cliente_id": string,"creado_en"?: string,"id"?: string,"token_hash": string,"usado_en"?: string | null,"vence_en": string
                  }
                  Update: {
                    "barberia_id"?: string,"cita_id"?: string | null,"cliente_id"?: string,"creado_en"?: string,"id"?: string,"token_hash"?: string,"usado_en"?: string | null,"vence_en"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "magic_tokens_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "magic_tokens_cita_id_fkey"
      columns: ["cita_id"]
isOneToOne: false
      referencedRelation: "citas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "magic_tokens_cliente_id_fkey"
      columns: ["cliente_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id"]
    }
                  ]
                },"mensajes": {
                  Row: {
                    "barberia_id": string,"cita_id": string | null,"cliente_id": string | null,"creado_en": string,"error": string | null,"estado": string,"id": string,"tipo": string,"wa_message_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"cita_id"?: string | null,"cliente_id"?: string | null,"creado_en"?: string,"error"?: string | null,"estado": string,"id"?: string,"tipo": string,"wa_message_id"?: string | null
                  }
                  Update: {
                    "barberia_id"?: string,"cita_id"?: string | null,"cliente_id"?: string | null,"creado_en"?: string,"error"?: string | null,"estado"?: string,"id"?: string,"tipo"?: string,"wa_message_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "mensajes_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mensajes_cita_id_fkey"
      columns: ["cita_id"]
isOneToOne: false
      referencedRelation: "citas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mensajes_cliente_id_fkey"
      columns: ["cliente_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id"]
    }
                  ]
                },"miembros": {
                  Row: {
                    "barberia_id": string,"barbero_id": string | null,"email": string | null,"id": string,"rol": Database["public"]['Enums']["rol_miembro"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"barbero_id"?: string | null,"email"?: string | null,"id"?: string,"rol": Database["public"]['Enums']["rol_miembro"],"user_id": string
                  }
                  Update: {
                    "barberia_id"?: string,"barbero_id"?: string | null,"email"?: string | null,"id"?: string,"rol"?: Database["public"]['Enums']["rol_miembro"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "miembros_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "miembros_barbero_id_fkey"
      columns: ["barbero_id"]
isOneToOne: false
      referencedRelation: "barberos"
      referencedColumns: ["id"]
    }
                  ]
                },"otp_codigos": {
                  Row: {
                    "barberia_id": string,"codigo_hash": string,"creado_en": string,"id": string,"intentos": number,"telefono_e164": string,"usado_en": string | null,"vence_en": string
                  }
                  ComputedFields: never
                  Insert: {
                    "barberia_id": string,"codigo_hash": string,"creado_en"?: string,"id"?: string,"intentos"?: number,"telefono_e164": string,"usado_en"?: string | null,"vence_en": string
                  }
                  Update: {
                    "barberia_id"?: string,"codigo_hash"?: string,"creado_en"?: string,"id"?: string,"intentos"?: number,"telefono_e164"?: string,"usado_en"?: string | null,"vence_en"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "otp_codigos_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    }
                  ]
                },"rate_eventos": {
                  Row: {
                    "clave": string,"creado_en": string,"id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "clave": string,"creado_en"?: string,"id"?: never
                  }
                  Update: {
                    "clave"?: string,"creado_en"?: string,"id"?: never
                  }
                  Relationships: [
                    
                  ]
                },"servicios": {
                  Row: {
                    "activo": boolean,"barberia_id": string,"duracion_min": number,"id": string,"nombre": string,"orden": number,"precio_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"barberia_id": string,"duracion_min": number,"id"?: string,"nombre": string,"orden"?: number,"precio_centavos": number
                  }
                  Update: {
                    "activo"?: boolean,"barberia_id"?: string,"duracion_min"?: number,"id"?: string,"nombre"?: string,"orden"?: number,"precio_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "servicios_barberia_id_fkey"
      columns: ["barberia_id"]
isOneToOne: false
      referencedRelation: "barberias"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "es_dueno":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"mi_barberia_id":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"rate_limit_consumir":
{ Args: { "p_clave": string,"p_max": number,"p_ventana_seg": number }; Returns: boolean
                           },
"reservar_cita":
{ Args: { "p_barberia_id": string,"p_barbero_id": string,"p_cliente_id": string,"p_excluir_cita"?: string,"p_fin": string,"p_inicio": string,"p_max_activas"?: number,"p_origen"?: Database["public"]['Enums']["origen_cita"],"p_precio_centavos": number,"p_servicio_id": string }; Returns: string
                           }
          }
          Enums: {
            "estado_cita": "pendiente"|"confirmada"|"en_curso"|"atendida"|"no_asistio"|"cancelada","origen_cita": "web"|"manual","rol_miembro": "dueno"|"barbero"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "estado_cita": ["pendiente", "confirmada", "en_curso", "atendida", "no_asistio", "cancelada"],"origen_cita": ["web", "manual"],"rol_miembro": ["dueno", "barbero"]
          }
        }
} as const
