export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          created_at: string
          description: string | null
          id: string
          logo_url: string | null
          name: string
          slug: string
          website: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          logo_url?: string | null
          name: string
          slug: string
          website?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          slug?: string
          website?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          parent_id: string | null
          slug: string
          sort_order: number | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      dispensaries: {
        Row: {
          address_1: string | null
          address_2: string | null
          canonical_url: string | null
          city: string
          claimed: boolean
          cover_image_url: string | null
          created_at: string
          delivery_available: boolean
          delivery_fee: number | null
          delivery_time: string | null
          description: string | null
          email: string | null
          featured: boolean
          free_delivery_min: number | null
          hero_image_url: string | null
          hours_json: Json | null
          id: string
          latitude: number | null
          legal_name: string | null
          license_number: string | null
          logo_url: string | null
          longitude: number | null
          medical_available: boolean
          name: string
          phone: string | null
          pickup_available: boolean
          postal_code: string | null
          rating: number | null
          recreational_available: boolean
          review_count: number | null
          seo_description: string | null
          seo_title: string | null
          short_description: string | null
          slug: string
          state: string
          status: string
          updated_at: string
          verification_status: string
          website: string | null
        }
        Insert: {
          address_1?: string | null
          address_2?: string | null
          canonical_url?: string | null
          city: string
          claimed?: boolean
          cover_image_url?: string | null
          created_at?: string
          delivery_available?: boolean
          delivery_fee?: number | null
          delivery_time?: string | null
          description?: string | null
          email?: string | null
          featured?: boolean
          free_delivery_min?: number | null
          hero_image_url?: string | null
          hours_json?: Json | null
          id?: string
          latitude?: number | null
          legal_name?: string | null
          license_number?: string | null
          logo_url?: string | null
          longitude?: number | null
          medical_available?: boolean
          name: string
          phone?: string | null
          pickup_available?: boolean
          postal_code?: string | null
          rating?: number | null
          recreational_available?: boolean
          review_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string | null
          slug: string
          state?: string
          status?: string
          updated_at?: string
          verification_status?: string
          website?: string | null
        }
        Update: {
          address_1?: string | null
          address_2?: string | null
          canonical_url?: string | null
          city?: string
          claimed?: boolean
          cover_image_url?: string | null
          created_at?: string
          delivery_available?: boolean
          delivery_fee?: number | null
          delivery_time?: string | null
          description?: string | null
          email?: string | null
          featured?: boolean
          free_delivery_min?: number | null
          hero_image_url?: string | null
          hours_json?: Json | null
          id?: string
          latitude?: number | null
          legal_name?: string | null
          license_number?: string | null
          logo_url?: string | null
          longitude?: number | null
          medical_available?: boolean
          name?: string
          phone?: string | null
          pickup_available?: boolean
          postal_code?: string | null
          rating?: number | null
          recreational_available?: boolean
          review_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string | null
          slug?: string
          state?: string
          status?: string
          updated_at?: string
          verification_status?: string
          website?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          brand: string | null
          brand_id: string | null
          category: string
          category_id: string | null
          cbd_percentage: number | null
          compare_at_price: number | null
          created_at: string
          description: string | null
          dispensary_id: string | null
          effects_json: Json | null
          external_source_id: string | null
          featured: boolean
          id: string
          image_url: string | null
          in_stock: boolean
          last_synced_at: string | null
          name: string
          normalized_name: string | null
          price: number
          sale_price: number | null
          slug: string | null
          stock_quantity: number
          strain_id: string | null
          strain_type: string | null
          subcategory: string | null
          tags_json: Json | null
          thc_percentage: number | null
          updated_at: string
          weight: string | null
        }
        Insert: {
          brand?: string | null
          brand_id?: string | null
          category?: string
          category_id?: string | null
          cbd_percentage?: number | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          dispensary_id?: string | null
          effects_json?: Json | null
          external_source_id?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          in_stock?: boolean
          last_synced_at?: string | null
          name: string
          normalized_name?: string | null
          price: number
          sale_price?: number | null
          slug?: string | null
          stock_quantity?: number
          strain_id?: string | null
          strain_type?: string | null
          subcategory?: string | null
          tags_json?: Json | null
          thc_percentage?: number | null
          updated_at?: string
          weight?: string | null
        }
        Update: {
          brand?: string | null
          brand_id?: string | null
          category?: string
          category_id?: string | null
          cbd_percentage?: number | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          dispensary_id?: string | null
          effects_json?: Json | null
          external_source_id?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          in_stock?: boolean
          last_synced_at?: string | null
          name?: string
          normalized_name?: string | null
          price?: number
          sale_price?: number | null
          slug?: string | null
          stock_quantity?: number
          strain_id?: string | null
          strain_type?: string | null
          subcategory?: string | null
          tags_json?: Json | null
          thc_percentage?: number | null
          updated_at?: string
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_strain_id_fkey"
            columns: ["strain_id"]
            isOneToOne: false
            referencedRelation: "strains"
            referencedColumns: ["id"]
          },
        ]
      }
      strains: {
        Row: {
          aliases_json: Json | null
          cbd_avg: number | null
          created_at: string
          description: string | null
          effects_json: Json | null
          flavors_json: Json | null
          id: string
          lineage_json: Json | null
          name: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          thc_avg: number | null
          type: string | null
        }
        Insert: {
          aliases_json?: Json | null
          cbd_avg?: number | null
          created_at?: string
          description?: string | null
          effects_json?: Json | null
          flavors_json?: Json | null
          id?: string
          lineage_json?: Json | null
          name: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          thc_avg?: number | null
          type?: string | null
        }
        Update: {
          aliases_json?: Json | null
          cbd_avg?: number | null
          created_at?: string
          description?: string | null
          effects_json?: Json | null
          flavors_json?: Json | null
          id?: string
          lineage_json?: Json | null
          name?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          thc_avg?: number | null
          type?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
