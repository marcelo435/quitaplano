
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "cartoes": {
                  Row: {
                    "created_at": string,"descricao": string | null,"dia_fechamento": number,"dia_vencimento": number,"foto_path": string | null,"id": string,"nome": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"descricao"?: string | null,"dia_fechamento": number,"dia_vencimento": number,"foto_path"?: string | null,"id"?: string,"nome": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"descricao"?: string | null,"dia_fechamento"?: number,"dia_vencimento"?: number,"foto_path"?: string | null,"id"?: string,"nome"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"categorias": {
                  Row: {
                    "created_at": string,"id": string,"nome": string,"tipo_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"nome": string,"tipo_id": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"nome"?: string,"tipo_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "categorias_tipo_id_user_id_fkey"
      columns: ["tipo_id","user_id"]
isOneToOne: false
      referencedRelation: "tipos"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"desejos": {
                  Row: {
                    "categoria_id": string | null,"comprado_em": string | null,"created_at": string,"foto_path": string | null,"guardado_centavos": number,"id": string,"nome": string,"preco_centavos": number,"tipo_id": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "categoria_id"?: string | null,"comprado_em"?: string | null,"created_at"?: string,"foto_path"?: string | null,"guardado_centavos"?: number,"id"?: string,"nome": string,"preco_centavos": number,"tipo_id"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "categoria_id"?: string | null,"comprado_em"?: string | null,"created_at"?: string,"foto_path"?: string | null,"guardado_centavos"?: number,"id"?: string,"nome"?: string,"preco_centavos"?: number,"tipo_id"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "desejos_categoria_id_tipo_id_user_id_fkey"
      columns: ["categoria_id","tipo_id","user_id"]
isOneToOne: false
      referencedRelation: "categorias"
      referencedColumns: ["id","tipo_id","user_id"]
    },{
      foreignKeyName: "desejos_tipo_id_user_id_fkey"
      columns: ["tipo_id","user_id"]
isOneToOne: false
      referencedRelation: "tipos"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"gastos": {
                  Row: {
                    "cartao_id": string | null,"categoria_id": string | null,"created_at": string,"data_compra": string,"descricao": string,"encerrado_na_parcela": number | null,"foto_path": string | null,"id": string,"num_parcelas": number,"parcela_inicial": number,"tipo_id": string,"user_id": string,"valor_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cartao_id"?: string | null,"categoria_id"?: string | null,"created_at"?: string,"data_compra": string,"descricao"?: string,"encerrado_na_parcela"?: number | null,"foto_path"?: string | null,"id"?: string,"num_parcelas"?: number,"parcela_inicial"?: number,"tipo_id": string,"user_id"?: string,"valor_centavos": number
                  }
                  Update: {
                    "cartao_id"?: string | null,"categoria_id"?: string | null,"created_at"?: string,"data_compra"?: string,"descricao"?: string,"encerrado_na_parcela"?: number | null,"foto_path"?: string | null,"id"?: string,"num_parcelas"?: number,"parcela_inicial"?: number,"tipo_id"?: string,"user_id"?: string,"valor_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "gastos_cartao_id_user_id_fkey"
      columns: ["cartao_id","user_id"]
isOneToOne: false
      referencedRelation: "cartoes"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "gastos_categoria_id_tipo_id_user_id_fkey"
      columns: ["categoria_id","tipo_id","user_id"]
isOneToOne: false
      referencedRelation: "categorias"
      referencedColumns: ["id","tipo_id","user_id"]
    },{
      foreignKeyName: "gastos_tipo_id_user_id_fkey"
      columns: ["tipo_id","user_id"]
isOneToOne: false
      referencedRelation: "tipos"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"parcelas": {
                  Row: {
                    "gasto_id": string,"id": string,"mes_referencia": string,"numero": number,"user_id": string,"valor_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "gasto_id": string,"id"?: string,"mes_referencia": string,"numero": number,"user_id"?: string,"valor_centavos": number
                  }
                  Update: {
                    "gasto_id"?: string,"id"?: string,"mes_referencia"?: string,"numero"?: number,"user_id"?: string,"valor_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "parcelas_gasto_id_user_id_fkey"
      columns: ["gasto_id","user_id"]
isOneToOne: false
      referencedRelation: "gastos"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"rendas": {
                  Row: {
                    "id": string,"mes": string,"user_id": string,"valor_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"mes": string,"user_id"?: string,"valor_centavos": number
                  }
                  Update: {
                    "id"?: string,"mes"?: string,"user_id"?: string,"valor_centavos"?: number
                  }
                  Relationships: [
                    
                  ]
                },"tipos": {
                  Row: {
                    "created_at": string,"foto_path": string | null,"id": string,"nome": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"foto_path"?: string | null,"id"?: string,"nome": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"foto_path"?: string | null,"id"?: string,"nome"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "encerrar_parcelamento":
{ Args: { "p_a_partir": number,"p_gasto_id": string,"p_valor_quitacao_centavos": number }; Returns: undefined
                           },
"salvar_gasto":
{ Args: { "p_cartao_id": string,"p_categoria_id"?: string,"p_data_compra": string,"p_descricao": string,"p_foto_path": string,"p_id": string,"p_num_parcelas": number,"p_parcela_inicial"?: number,"p_parcelas": Json,"p_tipo_id": string,"p_valor_centavos": number }; Returns: string
                           }
          }
          Enums: {
            [_ in never]: never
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
            
          }
        }
} as const
